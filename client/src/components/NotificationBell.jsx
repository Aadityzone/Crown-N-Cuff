import React, { useState } from 'react';
import { Bell, Check, Package } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

const NotificationBell = () => {
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  const [open, setOpen] = useState(false);

  const handleNotificationClick = async (notification) => {
    if (!notification.read) {
      await markAsRead(notification._id);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((value) => !value)}
        className="relative p-2 text-white/70 hover:text-white transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />

        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-crimson text-white text-[9px] font-bold flex items-center justify-center">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />

          <div className="absolute right-0 top-12 z-50 w-[340px] max-w-[calc(100vw-2rem)] bg-[#0E0E0E] border border-white/10 shadow-2xl rounded-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <div>
                <h3 className="font-playfair text-white text-base">
                  Notifications
                </h3>

                {unreadCount > 0 && (
                  <p className="text-[10px] text-white/40 mt-0.5">
                    {unreadCount} unread
                  </p>
                )}
              </div>

              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-[9px] uppercase tracking-widest text-white/50 hover:text-crimson transition-colors"
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-[420px] overflow-y-auto">
              {loading ? (
                <div className="p-8 text-center text-white/40 text-xs">
                  Loading...
                </div>
              ) : notifications.length === 0 ? (
                <div className="p-10 text-center">
                  <Bell className="w-8 h-8 text-white/10 mx-auto mb-3" />

                  <p className="text-sm text-white/50">
                    No notifications
                  </p>

                  <p className="text-[10px] text-white/30 mt-1">
                    You're all caught up.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <button
                    key={notification._id}
                    onClick={() =>
                      handleNotificationClick(notification)
                    }
                    className={`w-full text-left px-4 py-4 border-b border-white/5 hover:bg-white/[0.03] transition-colors ${
                      !notification.read
                        ? 'bg-white/[0.02]'
                        : ''
                    }`}
                  >
                    <div className="flex gap-3">
                      <div className="w-9 h-9 shrink-0 rounded-full bg-crimson/10 flex items-center justify-center">
                        <Package className="w-4 h-4 text-crimson" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4
                            className={`text-xs ${
                              notification.read
                                ? 'text-white/60'
                                : 'text-white font-semibold'
                            }`}
                          >
                            {notification.title}
                          </h4>

                          {!notification.read && (
                            <span className="w-2 h-2 rounded-full bg-crimson shrink-0 mt-1" />
                          )}
                        </div>

                        <p className="text-[11px] text-white/40 mt-1 leading-relaxed">
                          {notification.message}
                        </p>

                        <p className="text-[9px] text-white/20 mt-2">
                          {new Date(
                            notification.createdAt
                          ).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>

            {notifications.length > 0 && (
              <div className="px-4 py-2.5 border-t border-white/10 flex items-center justify-center gap-2 text-[9px] uppercase tracking-widest text-white/20">
                <Check className="w-3 h-3" />
                Notifications are synced
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;