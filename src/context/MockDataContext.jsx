import { useState } from 'react';
import { MockDataContext } from '@/context/mockDataContextInstance';
import {
  INITIAL_CONFIG_HISTORY,
  INITIAL_DRONES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_REQUESTS,
  INITIAL_SYSTEM_CONFIG,
  INITIAL_USERS,
} from '@/data/mockData';

export function MockDataProvider({ children }) {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [systemConfig, setSystemConfig] = useState(INITIAL_SYSTEM_CONFIG);
  const [configHistory, setConfigHistory] = useState(INITIAL_CONFIG_HISTORY);
  const [drones, setDrones] = useState(INITIAL_DRONES);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  // Admin: User management
  const createUser = (payload) => {
    const newUser = {
      id: `u-${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone?.trim() || '',
      address: payload.address?.trim() || '',
      role: payload.role,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [newUser, ...prev]);
    return newUser;
  };

  const updateUser = (userId, payload) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              fullName: payload.fullName.trim(),
              phone: payload.phone?.trim() || '',
              address: payload.address?.trim() || '',
              role: payload.role,
            }
          : u
      )
    );
  };

  const toggleUserStatus = (userId) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE' }
          : u
      )
    );
  };

  // Admin: System Configuration & Change History
  const updateSystemConfigSection = (sectionKey, sectionLabel, newValues, changedBy) => {
    const oldSection = systemConfig[sectionKey] || {};
    const changes = [];

    Object.keys(newValues).forEach((key) => {
      if (String(oldSection[key]) !== String(newValues[key])) {
        changes.push({
          id: `ch-${Date.now()}-${key}`,
          section: sectionLabel,
          configKey: key,
          oldValue: String(oldSection[key]),
          newValue: String(newValues[key]),
          changedBy: changedBy || 'admin@dronedss.local',
          changedAt: new Date().toISOString(),
        });
      }
    });

    if (changes.length > 0) {
      setSystemConfig((prev) => ({
        ...prev,
        [sectionKey]: { ...prev[sectionKey], ...newValues },
      }));
      setConfigHistory((prev) => [...changes, ...prev]);
    }
    return changes.length;
  };

  // Customer: Delivery Requests
  const createDeliveryRequest = (customerEmail, payload) => {
    const newReq = {
      id: `REQ-${Math.floor(1005 + Math.random() * 8990)}`,
      customerEmail,
      recipientName: payload.recipientName.trim(),
      recipientPhone: payload.recipientPhone.trim(),
      deliveryAddress: payload.deliveryAddress.trim(),
      coordX: Number(payload.coordX),
      coordY: Number(payload.coordY),
      itemType: payload.itemType.trim(),
      weightKg: Number(payload.weightKg),
      dimensionsCm: payload.dimensionsCm.trim(),
      timeWindowStart: payload.timeWindowStart,
      timeWindowEnd: payload.timeWindowEnd,
      status: 'PENDING',
      rejectionReason: '',
      simulationResult: null,
      createdAt: new Date().toISOString(),
    };
    setRequests((prev) => [newReq, ...prev]);
    return newReq;
  };

  const cancelDeliveryRequest = (requestId) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId && r.status === 'PENDING'
          ? { ...r, status: 'CANCELLED' }
          : r
      )
    );
  };

  // Manager: Approve / Reject Request -> Creates Order + Notification
  const approveRequest = (requestId) => {
    const target = requests.find((r) => r.id === requestId);
    if (!target || target.status !== 'PENDING') return;

    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'APPROVED' } : r))
    );

    const newOrder = {
      id: `ORD-${Math.floor(2010 + Math.random() * 7900)}`,
      source: 'REQUEST',
      requestId: target.id,
      recipientName: target.recipientName,
      deliveryAddress: target.deliveryAddress,
      coordX: target.coordX,
      coordY: target.coordY,
      weightKg: target.weightKg,
      timeWindowStart: target.timeWindowStart,
      timeWindowEnd: target.timeWindowEnd,
      status: 'READY',
      assignedDroneId: null,
    };
    setOrders((prev) => [newOrder, ...prev]);

    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        recipientEmail: target.customerEmail,
        title: `Yêu cầu ${target.id} đã được duyệt`,
        message: `Đơn hàng giao tới ${target.deliveryAddress} đã sẵn sàng đưa vào kế hoạch bay.`,
        type: 'SUCCESS',
        isRead: false,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const rejectRequest = (requestId, reason) => {
    const target = requests.find((r) => r.id === requestId);
    if (!target || target.status !== 'PENDING') return;

    const finalReason = reason?.trim() || 'Không đáp ứng điều kiện vận hành.';
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: 'REJECTED', rejectionReason: finalReason }
          : r
      )
    );

    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        recipientEmail: target.customerEmail,
        title: `Yêu cầu ${target.id} bị từ chối`,
        message: `Lý do: ${finalReason}`,
        type: 'DANGER',
        isRead: false,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  // Manager: Orders & Drones & Import
  const updateOrderStatus = (orderId, status) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  const importOrdersBatch = (importedRows, sourceLabel) => {
    const newOrders = importedRows.map((row, idx) => ({
      id: `ORD-${Math.floor(3000 + Math.random() * 6000) + idx}`,
      source: sourceLabel,
      requestId: null,
      recipientName: row.recipientName,
      deliveryAddress: row.deliveryAddress,
      coordX: Number(row.coordX),
      coordY: Number(row.coordY),
      weightKg: Number(row.weightKg),
      timeWindowStart: row.timeWindowStart,
      timeWindowEnd: row.timeWindowEnd,
      status: 'READY',
      assignedDroneId: null,
    }));
    setOrders((prev) => [...newOrders, ...prev]);
    return newOrders.length;
  };

  const updateDroneStatus = (droneId, status) => {
    setDrones((prev) =>
      prev.map((d) => (d.id === droneId ? { ...d, status } : d))
    );
  };

  const addDrone = (payload) => {
    const newDrone = {
      id: payload.id.trim().toUpperCase(),
      name: payload.name.trim(),
      maxPayloadKg: Number(payload.maxPayloadKg),
      flightSpeedMs: Number(payload.flightSpeedMs),
      batteryCapacityWh: Number(payload.batteryCapacityWh),
      batteryPercent: Number(payload.batteryPercent || 100),
      status: 'AVAILABLE',
    };
    setDrones((prev) => [...prev, newDrone]);
  };

  const applyDssPlan = (plan) => {
    const droneByOrderId = {};
    plan.routes.forEach((route) => {
      route.stops.forEach((stop) => {
        droneByOrderId[stop.orderId] = route.droneId;
      });
    });

    setOrders((prev) =>
      prev.map((o) =>
        droneByOrderId[o.id]
          ? { ...o, status: 'PLANNED', assignedDroneId: droneByOrderId[o.id] }
          : o
      )
    );
  };

  // Notifications
  const markNotificationRead = (notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsRead = (email) => {
    setNotifications((prev) =>
      prev.map((n) =>
        !email || n.recipientEmail === email ? { ...n, isRead: true } : n
      )
    );
  };

  return (
    <MockDataContext.Provider
      value={{
        users,
        systemConfig,
        configHistory,
        drones,
        requests,
        orders,
        notifications,
        createUser,
        updateUser,
        toggleUserStatus,
        updateSystemConfigSection,
        createDeliveryRequest,
        cancelDeliveryRequest,
        approveRequest,
        rejectRequest,
        updateOrderStatus,
        importOrdersBatch,
        updateDroneStatus,
        addDrone,
        applyDssPlan,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </MockDataContext.Provider>
  );
}
