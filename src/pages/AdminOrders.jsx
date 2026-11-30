
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  RefreshCw,
  Package,
  IndianRupee,
  Clock3,
  CheckCircle2,
  ShoppingBag,
  MapPin,
  Phone,
  Mail,
  ChevronDown,
  Menu,
  X,
  Eye,
  Truck,
  CircleCheck,
  LogOut,
} from 'lucide-react';
import './AdminOrders.css';

// Local and deployed backend URL
const API_URL = `${import.meta.env.VITE_API_URL}/api/orders`;

const STATUSES = [
  'Placed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const statusColors = {
  Placed: 'placed',
  Processing: 'processing',
  Shipped: 'shipped',
  Delivered: 'delivered',
  Cancelled: 'cancelled',
};

const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (date) => {
  if (!date) return 'N/A';

  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getOrderId = (order) =>
  order?.orderNumber ||
  (order?._id ? order._id.slice(-8).toUpperCase() : 'N/A');

const getCustomerName = (order) =>
  order?.customer?.fullName ||
  order?.customerName ||
  order?.name ||
  order?.shippingAddress?.name ||
  order?.address?.fullName ||
  order?.address?.name ||
  'Customer';

const getCustomerEmail = (order) =>
  order?.customer?.email ||
  order?.email ||
  order?.shippingAddress?.email ||
  order?.address?.email ||
  'No email';

const getCustomerPhone = (order) =>
  order?.customer?.mobile ||
  order?.customer?.mobileNumber ||
  order?.phone ||
  order?.shippingAddress?.phone ||
  order?.address?.mobile ||
  order?.address?.mobileNumber ||
  order?.address?.phone ||
  'No phone';

const getAddress = (order) => {
  const address = order?.address || order?.shippingAddress || {};

  if (typeof address === 'string') return address;

  return [
    address.house,
    address.street,
    address.landmark,
    address.city,
    address.state,
    address.pin,
    address.instructions,
  ].filter(Boolean).join(', ');
};

const getItems = (order) =>
  order?.items || order?.products || [];

const getTotal = (order) =>
  order?.totalAmount ??
  order?.total ??
  order?.grandTotal ??
  0;

const getItemName = (item) =>
  item?.name ||
  item?.productName ||
  item?.title ||
  'Product';

const getItemPrice = (item) =>
  item?.price ?? item?.sellingPrice ?? 0;

const getItemQuantity = (item) =>
  item?.quantity ?? item?.qty ?? 1;

function AdminOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingOrder, setUpdatingOrder] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const modalRef = useRef(null);

  const handleLogout = () => {
    localStorage.removeItem('aromalux_admin_token');
    navigate('/admin/login', { replace: true });
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('aromalux_admin_token');

    if (!token) {
      handleLogout();
      return null;
    }

    return {
      Authorization: `Bearer ${token}`,
    };
  };

  const fetchOrders = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const headers = getAuthHeaders();

      if (!headers) return;

      const response = await fetch(API_URL, {
        method: 'GET',
        headers,
      });

      if (response.status === 401 || response.status === 403) {
        handleLogout();
        return;
      }

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || 'Unable to fetch orders.');
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const stats = useMemo(() => {
    const totalOrders = orders.length;

    const totalRevenue = orders
      .filter((order) => order.orderStatus !== 'Cancelled')
      .reduce((sum, order) => sum + Number(getTotal(order)), 0);

    const pendingOrders = orders.filter(
      (order) =>
        order.orderStatus === 'Placed' ||
        order.orderStatus === 'Processing'
    ).length;

    const shippedOrders = orders.filter(
      (order) => order.orderStatus === 'Shipped'
    ).length;

    const deliveredOrders = orders.filter(
      (order) => order.orderStatus === 'Delivered'
    ).length;

    return {
      totalOrders,
      totalRevenue,
      pendingOrders,
      shippedOrders,
      deliveredOrders,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();

    return orders.filter((order) => {
      const name = getCustomerName(order).toLowerCase();
      const email = getCustomerEmail(order).toLowerCase();
      const phone = getCustomerPhone(order).toLowerCase();
      const id = String(order._id || '').toLowerCase();
      const shortId = getOrderId(order).toLowerCase();

      const matchesSearch =
        !term ||
        name.includes(term) ||
        email.includes(term) ||
        phone.includes(term) ||
        id.includes(term) ||
        shortId.includes(term);

      const matchesStatus =
        filterStatus === 'All' ||
        order.orderStatus === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, filterStatus]);

  const updateStatus = async (orderId, newStatus) => {
    try {
      setUpdatingOrder(orderId);
      setError('');

      const headers = getAuthHeaders();

      if (!headers) return;

      const response = await fetch(
        `${API_URL}/${orderId}/status`,
        {
          method: 'PATCH',
          headers: {
            ...headers,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderStatus: newStatus,
          }),
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleLogout();
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Failed to update order status.'
        );
      }

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderId ? data.order : order
        )
      );

      setSelectedOrder((prev) =>
        prev && prev._id === orderId ? data.order : prev
      );
    } catch (err) {
      setError(err.message || 'Status update failed.');
    } finally {
      setUpdatingOrder('');
    }
  };

  const openOrder = (order) => {
    setSelectedOrder(order);

    setTimeout(() => {
      if (modalRef.current) {
        modalRef.current.scrollTop = 0;
      }
    }, 50);
  };

  const closeModal = () => {
    setSelectedOrder(null);
  };

  const renderTimeline = (status) => {
    const timeline = [
      'Placed',
      'Processing',
      'Shipped',
      'Delivered',
    ];

    const currentIndex = timeline.indexOf(status);

    if (status === 'Cancelled') {
      return (
        <div className="order-timeline cancelled-timeline">
          <div className="timeline-item active">
            <div className="timeline-icon">
              <X size={16} />
            </div>
            <div className="timeline-content">
              <strong>Cancelled</strong>
              <span>This order has been cancelled.</span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="order-timeline">
        {timeline.map((step, index) => {
          const completed = index <= currentIndex;

          return (
            <div
              key={step}
              className={`timeline-item ${
                completed ? 'active' : ''
              }`}
            >
              <div className="timeline-icon">
                {completed ? (
                  <CheckCircle2 size={16} />
                ) : (
                  <CircleCheck size={16} />
                )}
              </div>

              <div className="timeline-content">
                <strong>{step}</strong>
                <span>
                  {index === 0 && 'Order received'}
                  {index === 1 && 'Order is being prepared'}
                  {index === 2 && 'Order dispatched'}
                  {index === 3 && 'Order successfully delivered'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="admin-orders-page">

      <aside
        className={`admin-sidebar ${
          sidebarOpen ? 'sidebar-open' : ''
        }`}
      >
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <ShoppingBag size={22} />
          </div>

          <div>
            <h2>AromaLux</h2>
            <span>Admin Panel</span>
          </div>

          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-menu">
          <span className="sidebar-label">MANAGEMENT</span>

          <div className="sidebar-menu-item active">
            <Package size={19} />
            <span>Orders</span>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Order Management</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '12px',
              marginTop: '15px',
              background: '#dc2626',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="admin-main">

        <header className="admin-header">
          <div className="admin-header-left">
            <button
              className="sidebar-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>

            <div>
              <h1>Orders</h1>
              <p>Manage and track customer orders</p>
            </div>
          </div>

          <button
            className="refresh-button"
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? 'refresh-spinning' : ''}
            />
            <span>
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </span>
          </button>
        </header>

        {error && (
          <div className="admin-error">
            <span>{error}</span>
            <button
              onClick={() => setError('')}
              aria-label="Dismiss error"
            >
              <X size={18} />
            </button>
          </div>
        )}

        <section className="admin-stats">

          <div className="stat-card">
            <div className="stat-card-top">
              <span>Total Orders</span>
              <div className="stat-icon orders-icon">
                <ShoppingBag size={20} />
              </div>
            </div>
            <h2>{stats.totalOrders}</h2>
            <p>All received orders</p>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span>Total Revenue</span>
              <div className="stat-icon revenue-icon">
                <IndianRupee size={20} />
              </div>
            </div>
            <h2>{formatINR(stats.totalRevenue)}</h2>
            <p>Excluding cancelled orders</p>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span>Pending Orders</span>
              <div className="stat-icon pending-icon">
                <Clock3 size={20} />
              </div>
            </div>
            <h2>{stats.pendingOrders}</h2>
            <p>Placed or processing</p>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span>Shipped</span>
              <div className="stat-icon shipped-icon">
                <Truck size={20} />
              </div>
            </div>
            <h2>{stats.shippedOrders}</h2>
            <p>Orders in transit</p>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span>Delivered</span>
              <div className="stat-icon delivered-icon">
                <CheckCircle2 size={20} />
              </div>
            </div>
            <h2>{stats.deliveredOrders}</h2>
            <p>Successfully completed</p>
          </div>

        </section>

        <section className="orders-section">

          <div className="orders-section-header">
            <div>
              <h2>All Orders</h2>
              <p>View, search and manage your orders</p>
            </div>

            <span className="orders-count">
              {filteredOrders.length} orders
            </span>
          </div>

          <div className="orders-toolbar">

            <div className="orders-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search name, phone, email or order ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="orders-filter">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="All">All Statuses</option>

                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <ChevronDown size={16} />
            </div>
          </div>

          {loading ? (
            <div className="orders-loading">
              <RefreshCw
                size={30}
                className="refresh-spinning"
              />
              <p>Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="orders-empty">
              <div className="empty-icon">
                <Package size={35} />
              </div>

              <h3>No orders found</h3>

              <p>
                {orders.length === 0
                  ? 'Orders placed on your website will appear here.'
                  : 'Try changing your search or filter.'}
              </p>

              {(search || filterStatus !== 'All') && (
                <button
                  className="clear-filter-button"
                  onClick={() => {
                    setSearch('');
                    setFilterStatus('All');
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="orders-list">

              {filteredOrders.map((order) => (
                <article className="order-card" key={order._id}>

                  <div className="order-card-top">

                    <div className="order-card-identity">
                      <div className="order-card-icon">
                        <Package size={20} />
                      </div>

                      <div>
                        <h3>
                          Order #{getOrderId(order)}
                        </h3>

                        <span className="order-date">
                          {formatDate(order.createdAt)}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`order-status-badge ${
                        statusColors[order.orderStatus] || 'placed'
                      }`}
                    >
                      {order.orderStatus || 'Placed'}
                    </span>
                  </div>

                  <div className="order-card-details">

                    <div className="order-customer">
                      <strong>{getCustomerName(order)}</strong>

                      <span>
                        <Phone size={14} />
                        {getCustomerPhone(order)}
                      </span>

                      <span>
                        <Mail size={14} />
                        {getCustomerEmail(order)}
                      </span>
                    </div>

                    <div className="order-card-amount">
                      <span>Total Amount</span>
                      <strong>{formatINR(getTotal(order))}</strong>
                      <small>
                        {getItems(order).length} item(s)
                      </small>
                    </div>
                  </div>

                  <div className="order-card-bottom">

                    <div className="order-status-control">
                      <label>Update status</label>

                      <div className="status-select-wrapper">
                        <select
                          value={order.orderStatus || 'Placed'}
                          disabled={updatingOrder === order._id}
                          onChange={(e) =>
                            updateStatus(order._id, e.target.value)
                          }
                        >
                          {STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        <ChevronDown size={15} />
                      </div>

                      {updatingOrder === order._id && (
                        <span className="status-updating">
                          Updating...
                        </span>
                      )}
                    </div>

                    <button
                      className="view-order-button"
                      onClick={() => openOrder(order)}
                    >
                      <Eye size={17} />
                      View Details
                    </button>
                  </div>
                </article>
              ))}

            </div>
          )}
        </section>
      </main>

      {selectedOrder && (
        <div
          className="order-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="order-modal"
            ref={modalRef}
            onClick={(e) => e.stopPropagation()}
          >

            <div className="order-modal-header">
              <div>
                <span className="modal-eyebrow">
                  ORDER DETAILS
                </span>

                <h2>#{getOrderId(selectedOrder)}</h2>

                <p>{formatDate(selectedOrder.createdAt)}</p>
              </div>

              <button
                className="modal-close-button"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={22} />
              </button>
            </div>

            <div className="modal-status-section">

              <div className="modal-status-heading">
                <h3>Order Status</h3>

                <span
                  className={`order-status-badge ${
                    statusColors[selectedOrder.orderStatus] || 'placed'
                  }`}
                >
                  {selectedOrder.orderStatus || 'Placed'}
                </span>
              </div>

              {renderTimeline(selectedOrder.orderStatus || 'Placed')}
            </div>

            <div className="modal-info-section">

              <h3>Customer Information</h3>

              <div className="customer-info-grid">

                <div className="customer-info-item">
                  <div className="info-icon">
                    <ShoppingBag size={17} />
                  </div>

                  <div>
                    <span>Name</span>
                    <strong>{getCustomerName(selectedOrder)}</strong>
                  </div>
                </div>

                <div className="customer-info-item">
                  <div className="info-icon">
                    <Phone size={17} />
                  </div>

                  <div>
                    <span>Phone</span>
                    <strong>{getCustomerPhone(selectedOrder)}</strong>
                  </div>
                </div>

                <div className="customer-info-item">
                  <div className="info-icon">
                    <Mail size={17} />
                  </div>

                  <div>
                    <span>Email</span>
                    <strong>{getCustomerEmail(selectedOrder)}</strong>
                  </div>
                </div>

                <div className="customer-info-item address-item">
                  <div className="info-icon">
                    <MapPin size={17} />
                  </div>

                  <div>
                    <span>Delivery Address</span>
                    <strong>
                      {getAddress(selectedOrder) || 'Address not available'}
                    </strong>
                  </div>
                </div>

              </div>
            </div>

            <div className="modal-items-section">

              <h3>Order Items</h3>

              <div className="modal-items-list">

                {getItems(selectedOrder).map((item, index) => (
                  <div
                    className="modal-product-item"
                    key={item._id || index}
                  >

                    <div className="modal-product-image">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={getItemName(item)}
                        />
                      ) : (
                        <Package size={24} />
                      )}
                    </div>

                    <div className="modal-product-info">
                      <strong>{getItemName(item)}</strong>

                      <span>
                        Qty: {getItemQuantity(item)}
                      </span>
                    </div>

                    <div className="modal-product-price">
                      {formatINR(
                        getItemPrice(item) * getItemQuantity(item)
                      )}
                    </div>
                  </div>
                ))}

              </div>
            </div>

            <div className="modal-pricing-section">

              <h3>Payment Summary</h3>

              <div className="pricing-row">
                <span>Subtotal</span>
                <span>
                  {formatINR(
                    selectedOrder.subtotal ??
                    selectedOrder.subTotal ??
                    getTotal(selectedOrder)
                  )}
                </span>
              </div>

              <div className="pricing-row">
                <span>Delivery</span>
                <span>
                  {formatINR(
                    selectedOrder.deliveryCharge ??
                    selectedOrder.shippingCharge ??
                    selectedOrder.shipping ??
                    0
                  )}
                </span>
              </div>

              {Number(selectedOrder.discount || 0) > 0 && (
                <div className="pricing-row discount-row">
                  <span>Discount</span>
                  <span>
                    -{formatINR(selectedOrder.discount)}
                  </span>
                </div>
              )}

              <div className="pricing-total-row">
                <strong>Total</strong>
                <strong>{formatINR(getTotal(selectedOrder))}</strong>
              </div>
            </div>

            <div className="modal-update-section">

              <label>Change Order Status</label>

              <div className="modal-status-select">
                <select
                  value={selectedOrder.orderStatus || 'Placed'}
                  disabled={updatingOrder === selectedOrder._id}
                  onChange={(e) =>
                    updateStatus(selectedOrder._id, e.target.value)
                  }
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                <ChevronDown size={16} />
              </div>

              {updatingOrder === selectedOrder._id && (
                <span className="status-updating">
                  Updating status...
                </span>
              )}
            </div>

            <div className="order-modal-footer">
              <button
                className="modal-done-button"
                onClick={closeModal}
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminOrders;
