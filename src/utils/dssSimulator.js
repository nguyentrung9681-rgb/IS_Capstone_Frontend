const DRONE_COLORS = ['#1e40af', '#15803d', '#b45309', '#7c2d12', '#0f766e'];

function distance(a, b) {
  const dx = a.coordX - b.coordX;
  const dy = a.coordY - b.coordY;
  // Scale 1 coordinate unit = 120 meters for realistic urban flight
  return Math.sqrt(dx * dx + dy * dy) * 120;
}

function parseMinutes(hhmm) {
  const [h, m] = (hhmm || '09:00').split(':').map(Number);
  return (h || 9) * 60 + (m || 0);
}

function formatMinutes(totalMin) {
  const h = Math.floor(totalMin / 60) % 24;
  const m = Math.round(totalMin % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function runAlgorithm(algorithm, depot, drones, orders, systemConfig, weatherOverride) {
  const weather = weatherOverride || systemConfig.weather;
  const energyModel = systemConfig.energy;
  const minReservePct = systemConfig.battery.minReservePercent;
  const weatherPenalty =
    1 +
    (weather.condition === 'WINDY' ? 0.12 : weather.condition === 'LIGHT_RAIN' ? 0.18 : 0) +
    (weather.rainPenaltyPercent || 0) / 100;

  const remaining = [...orders];
  const routes = [];
  let totalEnergyWh = 0;
  let maxCompletionMin = 0;
  let servedCount = 0;
  let onTimeCount = 0;
  let payloadViolations = 0;
  let reserveViolations = 0;

  drones.forEach((drone, dIdx) => {
    const stops = [];
    let currentPos = { coordX: depot.coordX, coordY: depot.coordY };
    let currentLoad = 0;
    let routeEnergyWh = 0;
    let elapsedMin = 0;
    const startClockMin = 8 * 60 + 30; // 08:30 dispatch

    while (remaining.length > 0) {
      let bestIdx = -1;
      let bestScore = Infinity;

      for (let i = 0; i < remaining.length; i++) {
        const candidate = remaining[i];
        if (currentLoad + candidate.weightKg > drone.maxPayloadKg) {
          continue;
        }

        const distM = distance(currentPos, candidate);
        if (algorithm === 'NEAREST_NEIGHBOR') {
          if (distM < bestScore) {
            bestScore = distM;
            bestIdx = i;
          }
        } else {
          // Energy-Aware Heuristic: accounts for carried load, return-to-depot, and time window
          const returnDistM = distance(candidate, depot);
          const loadFactor = 1 + (candidate.weightKg / drone.maxPayloadKg) * 0.45;
          const twEndMin = parseMinutes(candidate.timeWindowEnd) - startClockMin;
          const urgency = Math.max(0, 120 - (twEndMin - elapsedMin)) * 12;
          const score = distM * loadFactor + returnDistM * 0.15 - urgency;
          if (score < bestScore) {
            bestScore = score;
            bestIdx = i;
          }
        }
      }

      if (bestIdx === -1) break;

      const chosen = remaining.splice(bestIdx, 1)[0];
      const legDistM = distance(currentPos, chosen);
      const flightTimeSec = legDistM / drone.flightSpeedMs;
      const powerW =
        (energyModel.basePowerW + chosen.weightKg * energyModel.payloadFactorWPerKg) *
        weatherPenalty;
      const legEnergyWh = (powerW * (flightTimeSec / 3600)) + (energyModel.hoverPowerW * (45 / 3600));

      elapsedMin += flightTimeSec / 60 + 2; // +2 min drop-off
      const arrivalClockMin = startClockMin + elapsedMin;
      const twEnd = parseMinutes(chosen.timeWindowEnd);
      const isOnTime = arrivalClockMin <= twEnd;

      currentLoad += chosen.weightKg;
      routeEnergyWh += legEnergyWh;
      servedCount += 1;
      if (isOnTime) onTimeCount += 1;

      stops.push({
        orderId: chosen.id,
        recipientName: chosen.recipientName,
        coordX: chosen.coordX,
        coordY: chosen.coordY,
        weightKg: chosen.weightKg,
        legDistanceM: Math.round(legDistM),
        legEnergyWh: Number(legEnergyWh.toFixed(1)),
        eta: formatMinutes(arrivalClockMin),
        isOnTime,
      });

      currentPos = { coordX: chosen.coordX, coordY: chosen.coordY };
    }

    if (stops.length > 0) {
      // Return leg to depot
      const returnDistM = distance(currentPos, depot);
      const returnTimeSec = returnDistM / drone.flightSpeedMs;
      const returnEnergyWh = (energyModel.basePowerW * weatherPenalty) * (returnTimeSec / 3600);
      routeEnergyWh += returnEnergyWh;
      elapsedMin += returnTimeSec / 60;

      const remainingBatteryPct = Math.max(
        0,
        drone.batteryPercent - (routeEnergyWh / drone.batteryCapacityWh) * 100
      );
      if (remainingBatteryPct < minReservePct) {
        reserveViolations += 1;
      }
      if (currentLoad > drone.maxPayloadKg) {
        payloadViolations += 1;
      }

      totalEnergyWh += routeEnergyWh;
      maxCompletionMin = Math.max(maxCompletionMin, elapsedMin);

      routes.push({
        droneId: drone.id,
        droneName: drone.name,
        color: DRONE_COLORS[dIdx % DRONE_COLORS.length],
        totalLoadKg: Number(currentLoad.toFixed(1)),
        routeEnergyWh: Number(routeEnergyWh.toFixed(1)),
        remainingBatteryPct: Number(remainingBatteryPct.toFixed(1)),
        completionMin: Math.round(elapsedMin),
        stops,
      });
    }
  });

  const onTimeRate = servedCount > 0 ? Math.round((onTimeCount / servedCount) * 100) : 0;

  return {
    algorithm,
    label:
      algorithm === 'NEAREST_NEIGHBOR'
        ? 'Nearest Neighbor (Baseline)'
        : 'Energy-Aware Heuristic',
    servedOrders: servedCount,
    totalOrders: orders.length,
    unservedOrders: orders.length - servedCount,
    completionTimeMin: Math.round(maxCompletionMin),
    onTimeRate,
    totalEnergyWh: Number(totalEnergyWh.toFixed(1)),
    constraints: {
      payloadOk: payloadViolations === 0,
      batteryOk: routes.every((r) => r.remainingBatteryPct > 0),
      reserveOk: reserveViolations === 0,
      timeWindowOk: onTimeRate >= 80,
    },
    routes,
  };
}

export function simulateComparison(depot, drones, orders, systemConfig, weatherOverride) {
  const nnPlan = runAlgorithm(
    'NEAREST_NEIGHBOR',
    depot,
    drones,
    orders,
    systemConfig,
    weatherOverride
  );
  const eaPlan = runAlgorithm(
    'ENERGY_AWARE',
    depot,
    drones,
    orders,
    systemConfig,
    weatherOverride
  );

  // Compute weighted DSS score (higher is better)
  const w = systemConfig.weights;
  const maxEnergy = Math.max(nnPlan.totalEnergyWh, eaPlan.totalEnergyWh, 1);
  const maxTime = Math.max(nnPlan.completionTimeMin, eaPlan.completionTimeMin, 1);

  const scorePlan = (plan) => {
    const energyScore = (1 - plan.totalEnergyWh / (maxEnergy * 1.2)) * 100;
    const timeScore = (1 - plan.completionTimeMin / (maxTime * 1.2)) * 100;
    const onTimeScore = plan.onTimeRate;
    return Number(
      (
        energyScore * w.energyWeight +
        onTimeScore * w.onTimeWeight +
        timeScore * w.completionTimeWeight
      ).toFixed(1)
    );
  };

  nnPlan.dssScore = scorePlan(nnPlan);
  eaPlan.dssScore = scorePlan(eaPlan);

  return { nnPlan, eaPlan };
}
