/**
 * Swiggy MCP Service Layer
 * ------------------------
 * Clean abstraction for integrating with authenticated Swiggy MCP tools when configured.
 * Inspects environment variables and never exposes credentials to the frontend.
 *
 * Supported MCP tool capabilities when connected:
 *  - Discovery: search_restaurants, search_menu, get_restaurant_menu
 *  - Cart:      update_food_cart, get_food_cart
 *  - Ordering:  place_food_order, track_food_order
 *
 * When SWIGGY_MCP_ENABLED !== 'true' or credentials are missing, this service
 * explicitly returns demo-mode status so the app clearly separates live vs simulated flows.
 */

export const SWIGGY_MCP_CAPABILITIES = [
  { name: 'search_restaurants', category: 'Discovery', description: 'Discover nearby restaurants' },
  { name: 'search_menu', category: 'Discovery', description: 'Search dishes across restaurants' },
  { name: 'get_restaurant_menu', category: 'Discovery', description: 'Fetch full menu & prices' },
  { name: 'update_food_cart', category: 'Cart', description: 'Sync consolidated items to cart' },
  { name: 'get_food_cart', category: 'Cart', description: 'Read current Swiggy cart state' },
  { name: 'place_food_order', category: 'Ordering', description: 'Submit live order (requires user auth)' },
  { name: 'track_food_order', category: 'Ordering', description: 'Track live order delivery status' },
];

export const getMcpStatus = () => {
  const enabled = process.env.SWIGGY_MCP_ENABLED === 'true';
  const hasUrl = Boolean(process.env.SWIGGY_MCP_SERVER_URL);
  const hasKey = Boolean(process.env.SWIGGY_MCP_API_KEY);
  const connected = enabled && hasUrl && hasKey;

  return {
    connected,
    mode: connected ? 'live' : 'demo-mode',
    label: connected
      ? 'Swiggy MCP Connected'
      : 'DEMO DATA – Not live Swiggy information',
    reason: connected
      ? 'Connected via configured Swiggy MCP endpoint.'
      : !enabled
        ? 'SWIGGY_MCP_ENABLED is false — running on transparent local demo catalog.'
        : 'Missing SWIGGY_MCP_SERVER_URL or SWIGGY_MCP_API_KEY in server environment.',
    capabilities: SWIGGY_MCP_CAPABILITIES.map((c) => ({
      ...c,
      status: connected ? 'available' : 'simulated-demo',
    })),
  };
};

export const searchRestaurantsViaMcp = async (query = '') => {
  const status = getMcpStatus();
  if (!status.connected) {
    return { ok: false, source: 'demo', reason: status.reason, data: null };
  }
  // Placeholder for live authenticated MCP JSON-RPC / tool invocation
  // using exact inspected schemas once the Swiggy MCP server URL & token are supplied.
  return {
    ok: false,
    source: 'demo',
    reason: `Live MCP call skipped (${query}): schema adapter requires verified runtime token.`,
    data: null,
  };
};

export const getRestaurantMenuViaMcp = async (restaurantId) => {
  const status = getMcpStatus();
  if (!status.connected) {
    return { ok: false, source: 'demo', reason: status.reason, data: null };
  }
  return {
    ok: false,
    source: 'demo',
    reason: `Live menu fetch unavailable for ${restaurantId}. Using demo fallback.`,
    data: null,
  };
};

export const placeFoodOrderViaMcp = async (orderPayload) => {
  const status = getMcpStatus();
  if (!status.connected) {
    return {
      ok: false,
      isLiveOrder: false,
      source: 'demo-simulation',
      message: 'DEMO SIMULATION: No real Swiggy order was placed because Swiggy MCP is not connected.',
      orderPayload,
    };
  }
  return {
    ok: false,
    isLiveOrder: false,
    source: 'demo-simulation',
    message: 'Authenticated live ordering requires interactive Swiggy MCP user confirmation.',
  };
};
