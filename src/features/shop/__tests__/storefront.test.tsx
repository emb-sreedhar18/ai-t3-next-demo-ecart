import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Storefront from "../components/storefront";
import { catalog } from "../../../server/catalog";

const fetchMock = jest.fn();
const json = (body: unknown, ok = true) => ({ ok, json: async () => body });

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  fetchMock.mockReset().mockResolvedValue(json({ products: catalog }));
  global.fetch = fetchMock;
});

async function openShop() {
  render(<Storefront />);
  await screen.findByRole("button", { name: "View On-the-Go Bottle" });
}

async function checkoutBottle() {
  await openShop();
  await userEvent.click(screen.getByRole("button", { name: "Add On-the-Go Bottle to bag" }));
  await userEvent.click(screen.getByRole("button", { name: "Bag 1" }));
  await userEvent.click(screen.getByRole("button", { name: /Continue to checkout/ }));
  await userEvent.type(screen.getByLabelText("Full name"), "Demo Customer");
  await userEvent.type(screen.getByLabelText("Email address"), "demo@example.com");
  await userEvent.type(screen.getByLabelText("Street address"), "123 Sample Street");
  await userEvent.type(screen.getByLabelText("City"), "Sample City");
  await userEvent.type(screen.getByLabelText("Postal code"), "12345");
}

it("displays the renamed application in the header and footer", async () => {
  await openShop();
  expect(within(screen.getByRole("banner")).getByRole("link", { name: "next_ecart home" })).toHaveAttribute("href", "/");
  expect(within(screen.getByRole("contentinfo")).getByRole("link", { name: "next_ecart home" })).toHaveAttribute("href", "/");
});

it("filters by category and search, sorts prices, and clears an empty search", async () => {
  await openShop();
  await userEvent.click(screen.getByRole("button", { name: "Electronics" }));
  expect(screen.getAllByRole("article")).toHaveLength(2);
  await userEvent.selectOptions(screen.getByLabelText("Sort products"), "price-low");
  expect(within(screen.getAllByRole("article")[0]).getByRole("button", { name: "View Type Mechanical Keyboard" })).toBeVisible();
  await userEvent.type(screen.getByRole("searchbox"), "missing");
  expect(screen.getByText("No everyday finds just yet.")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
  expect(screen.getAllByRole("article")).toHaveLength(8);
  await userEvent.type(screen.getByRole("searchbox"), "bottle");
  expect(screen.getAllByRole("article")).toHaveLength(1);
  await userEvent.click(screen.getByRole("link", { name: "Home & living" }));
  expect(screen.getByRole("searchbox")).toHaveValue("");
  expect(screen.getAllByRole("article")).toHaveLength(2);
  await userEvent.click(screen.getByRole("link", { name: "Shop all" }));
  expect(screen.getAllByRole("article")).toHaveLength(8);
});

it("shows product details and adds the selected product to the bag", async () => {
  await openShop();
  await userEvent.click(screen.getByRole("button", { name: "View Arc Table Lamp" }));
  const dialog = screen.getByRole("dialog", { name: "Arc Table Lamp" });
  expect(within(dialog).getByText(catalog[2].description)).toBeVisible();
  await userEvent.click(within(dialog).getByRole("button", { name: "Add to bag" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Bag 1" })).toBeVisible();
  expect(screen.getByRole("status")).toHaveTextContent("Arc Table Lamp added to your bag.");
  await userEvent.click(screen.getByRole("button", { name: "Dismiss notification" }));
  expect(screen.queryByText("Arc Table Lamp added to your bag.")).not.toBeInTheDocument();
});

it("restores and updates a saved bag, computes shipping, and removes products", async () => {
  localStorage.setItem("everyday-bag", JSON.stringify([{ productId: "go-bottle", quantity: 2 }]));
  await openShop();
  await userEvent.click(screen.getByRole("button", { name: "Bag 2" }));
  const dialog = screen.getByRole("dialog");
  expect(within(dialog).getByText("$69.00")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Increase On-the-Go Bottle quantity" }));
  expect(within(dialog).getByText("$101.00")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Increase On-the-Go Bottle quantity" }));
  expect(within(dialog).getByText("On us")).toBeVisible();
  expect(JSON.parse(localStorage.getItem("everyday-bag")!)).toEqual([{ productId: "go-bottle", quantity: 4 }]);
  await userEvent.click(screen.getByRole("button", { name: "Decrease On-the-Go Bottle quantity" }));
  expect(JSON.parse(localStorage.getItem("everyday-bag")!)[0].quantity).toBe(3);
  await userEvent.click(screen.getByRole("button", { name: "Remove On-the-Go Bottle" }));
  expect(within(dialog).getByText("Room for something good.")).toBeVisible();
});

it("limits quantity to ten", async () => {
  localStorage.setItem("everyday-bag", JSON.stringify([{ productId: "go-bottle", quantity: 10 }]));
  await openShop();
  expect(screen.getByRole("button", { name: "Add On-the-Go Bottle to bag" })).toBeDisabled();
  await userEvent.click(screen.getByRole("button", { name: "Bag 10" }));
  expect(screen.getByRole("button", { name: "Increase On-the-Go Bottle quantity" })).toBeDisabled();
});

it.each(["{", '[{"productId":"unknown","quantity":1}]', '[{"productId":"go-bottle","quantity":-1}]'])(
  "reports an invalid saved bag and still allows shopping: %s", async (saved) => {
    localStorage.setItem("everyday-bag", saved);
    await openShop();
    expect(screen.getByRole("status")).toHaveTextContent("Your saved bag could not be restored.");
    expect(screen.getByRole("button", { name: "Bag 0" })).toBeVisible();
  },
);

it("keeps the bag usable and warns when device storage is blocked", async () => {
  await openShop();
  const storage = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Blocked"); });
  try {
    await userEvent.click(screen.getByRole("button", { name: "Add On-the-Go Bottle to bag" }));
    expect(screen.getByRole("button", { name: "Bag 1" })).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("could not be saved on this device");
  } finally { storage.mockRestore(); }
});

it("allows retry after a catalog failure", async () => {
  fetchMock.mockResolvedValueOnce(json({ error: "Unavailable" }, false));
  render(<Storefront />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the collection.");
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("button", { name: "View On-the-Go Bottle" })).toBeVisible();
});

it("submits only product IDs and quantities, then clears the bag after confirmation", async () => {
  await checkoutBottle();
  fetchMock.mockResolvedValueOnce(json({ order: { id: "demo-order-123", subtotal: 3200, shipping: 500, total: 3700, status: "confirmed" } }));
  await userEvent.click(screen.getByRole("button", { name: /Place demo order/ }));
  expect(await screen.findByText("You're all set.")).toBeVisible();
  expect(screen.getByText("demo-order-123")).toBeVisible();
  expect(fetchMock).toHaveBeenLastCalledWith("/api/shop/orders", {
    method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": expect.any(String) },
    body: JSON.stringify({
      customer: { name: "Demo Customer", email: "demo@example.com", address: "123 Sample Street", city: "Sample City", postalCode: "12345" },
      items: [{ productId: "go-bottle", quantity: 1 }],
    }),
  });
  expect(localStorage.getItem("everyday-bag")).toBe("[]");
});

it("preserves the bag and shipping details after a failed order", async () => {
  await checkoutBottle();
  fetchMock.mockResolvedValueOnce(json({ error: "Shop temporarily unavailable." }, false));
  await userEvent.click(screen.getByRole("button", { name: /Place demo order/ }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Shop temporarily unavailable.");
  expect(screen.getByLabelText("Full name")).toHaveValue("Demo Customer");
  expect(JSON.parse(localStorage.getItem("everyday-bag")!)).toHaveLength(1);
  await waitFor(() => expect(screen.getByRole("button", { name: /Place demo order/ })).toBeEnabled());
});

it("keeps checkout details when returning to the bag", async () => {
  await checkoutBottle();
  await userEvent.click(screen.getByRole("button", { name: "Back to bag" }));
  await userEvent.click(screen.getByRole("button", { name: /Continue to checkout/ }));
  expect(screen.getByLabelText("Full name")).toHaveValue("Demo Customer");
  expect(screen.getByLabelText("Email address")).toHaveValue("demo@example.com");
  expect(screen.getByLabelText("Postal code")).toHaveValue("12345");
});

it("blocks duplicate submissions and reuses the retry key after an uncertain failure", async () => {
  await checkoutBottle();
  let rejectOrder!: (error: Error) => void;
  fetchMock.mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectOrder = reject; }));
  const form = screen.getByRole("button", { name: /Place demo order/ }).closest("form")!;
  act(() => {
    fireEvent.submit(form);
    fireEvent.submit(form);
  });
  expect(fetchMock).toHaveBeenCalledTimes(2);
  await act(async () => rejectOrder(new Error("Connection lost")));
  expect(await screen.findByRole("alert")).toHaveTextContent("Connection lost");
  const firstKey = fetchMock.mock.calls[1][1].headers["Idempotency-Key"];
  fetchMock.mockResolvedValueOnce(json({ order: { id: "retry", subtotal: 3200, shipping: 500, total: 3700, status: "confirmed" } }));
  await userEvent.click(screen.getByRole("button", { name: /Place demo order/ }));
  expect(await screen.findByText("You're all set.")).toBeVisible();
  expect(fetchMock.mock.calls[2][1].headers["Idempotency-Key"]).toBe(firstKey);
});

it("reuses the pending retry key after a same-tab reload", async () => {
  await checkoutBottle();
  fetchMock.mockRejectedValueOnce(new Error("Connection lost"));
  await userEvent.click(screen.getByRole("button", { name: /Place demo order/ }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Connection lost");
  const firstKey = fetchMock.mock.calls[1][1].headers["Idempotency-Key"];
  cleanup();
  await openShop();
  await userEvent.click(screen.getByRole("button", { name: "Bag 1" }));
  await userEvent.click(screen.getByRole("button", { name: /Continue to checkout/ }));
  await userEvent.type(screen.getByLabelText("Full name"), "Demo Customer");
  await userEvent.type(screen.getByLabelText("Email address"), "demo@example.com");
  await userEvent.type(screen.getByLabelText("Street address"), "123 Sample Street");
  await userEvent.type(screen.getByLabelText("City"), "Sample City");
  await userEvent.type(screen.getByLabelText("Postal code"), "12345");
  fetchMock.mockResolvedValueOnce(json({ order: { id: "retry", subtotal: 3200, shipping: 500, total: 3700, status: "confirmed" } }));
  await userEvent.click(screen.getByRole("button", { name: /Place demo order/ }));
  expect(await screen.findByText("You're all set.")).toBeVisible();
  expect(fetchMock.mock.calls[3][1].headers["Idempotency-Key"]).toBe(firstKey);
});

it("rejects malformed catalog data instead of displaying it", async () => {
  fetchMock.mockResolvedValueOnce(json({ products: [{ ...catalog[0], price: -1 }] }));
  render(<Storefront />);
  expect(await screen.findByRole("alert")).toHaveTextContent("The collection data is invalid.");
  expect(screen.queryByRole("article")).not.toBeInTheDocument();
});

it.each([true, false])("asks before replacing a conflicting bag (use other: %s)", async (useOther) => {
  await checkoutBottle();
  const oldValue = localStorage.getItem("everyday-bag");
  const remote = JSON.stringify([{ productId: "go-bottle", quantity: 2 }]);
  act(() => {
    localStorage.setItem("everyday-bag", remote);
    window.dispatchEvent(new StorageEvent("storage", { key: "everyday-bag", oldValue, newValue: remote, storageArea: localStorage }));
  });
  expect(screen.getByText(/Your bag changed in another tab/)).toBeVisible();
  expect(screen.getByRole("button", { name: /Place demo order/ })).toBeDisabled();
  await userEvent.click(screen.getByRole("button", { name: useOther ? "Use other tab's bag" : "Keep this bag" }));
  expect(JSON.parse(localStorage.getItem("everyday-bag")!)[0].quantity).toBe(useOther ? 2 : 1);
  expect(screen.getByRole("button", { name: /Place demo order/ })).toBeEnabled();
});

it("does not clear another tab's changes when an order is confirmed", async () => {
  await checkoutBottle();
  let resolveOrder!: (value: ReturnType<typeof json>) => void;
  fetchMock.mockImplementationOnce(() => new Promise((resolve) => { resolveOrder = resolve; }));
  fireEvent.submit(screen.getByRole("button", { name: /Place demo order/ }).closest("form")!);
  const oldValue = localStorage.getItem("everyday-bag");
  const remote = JSON.stringify([{ productId: "go-bottle", quantity: 2 }]);
  act(() => {
    localStorage.setItem("everyday-bag", remote);
    window.dispatchEvent(new StorageEvent("storage", { key: "everyday-bag", oldValue, newValue: remote, storageArea: localStorage }));
  });
  await act(async () => resolveOrder(json({ order: { id: "confirmed", subtotal: 3200, shipping: 500, total: 3700, status: "confirmed" } })));
  expect(screen.getByText(/Your order is confirmed. Your bag changed in another tab/)).toBeVisible();
  expect(localStorage.getItem("everyday-bag")).toBe(remote);
  await userEvent.click(screen.getByRole("button", { name: "Use other tab's bag" }));
  expect(localStorage.getItem("everyday-bag")).toBe(remote);
  expect(screen.queryByText(/Your order is confirmed. Your bag changed in another tab/)).not.toBeInTheDocument();
});

it("does not clear an unknown saved bag if storage becomes readable during checkout", async () => {
  const remote = JSON.stringify([{ productId: "go-bottle", quantity: 2 }]);
  localStorage.setItem("everyday-bag", remote);
  const getItem = Storage.prototype.getItem;
  const get = jest.spyOn(Storage.prototype, "getItem").mockImplementation(function (this: Storage, key) {
    if (this === localStorage && key === "everyday-bag") throw new Error("Blocked");
    return getItem.call(this, key);
  });
  try {
    await checkoutBottle();
    let resolveOrder!: (value: ReturnType<typeof json>) => void;
    fetchMock.mockImplementationOnce(() => new Promise((resolve) => { resolveOrder = resolve; }));
    fireEvent.submit(screen.getByRole("button", { name: /Place demo order/ }).closest("form")!);
    get.mockRestore();
    await act(async () => resolveOrder(json({ order: { id: "confirmed", subtotal: 3200, shipping: 500, total: 3700, status: "confirmed" } })));
    expect(screen.getByText(/Your order is confirmed. Your bag changed in another tab/)).toBeVisible();
    expect(localStorage.getItem("everyday-bag")).toBe(remote);
  } finally { get.mockRestore(); }
});

it("warns about a failed cart clear and preserves the session recovery marker", async () => {
  await checkoutBottle();
  const setItem = Storage.prototype.setItem;
  const removeItem = Storage.prototype.removeItem;
  const set = jest.spyOn(Storage.prototype, "setItem").mockImplementation(function (this: Storage, key, value) {
    if (this === localStorage && key === "everyday-bag") throw new Error("Blocked");
    setItem.call(this, key, value);
  });
  const remove = jest.spyOn(Storage.prototype, "removeItem").mockImplementation(function (this: Storage, key) {
    if (this === localStorage && key === "everyday-bag") throw new Error("Blocked");
    removeItem.call(this, key);
  });
  try {
    fetchMock.mockResolvedValueOnce(json({ order: { id: "confirmed", subtotal: 3200, shipping: 500, total: 3700, status: "confirmed" } }));
    await userEvent.click(screen.getByRole("button", { name: /Place demo order/ }));
    expect(await screen.findByText(/saved bag could not be cleared/)).toBeVisible();
    expect(JSON.parse(sessionStorage.getItem("everyday-completed-cart")!)).toEqual([{ productId: "go-bottle", quantity: 1 }]);
  } finally { set.mockRestore(); remove.mockRestore(); }
  cleanup();
  await openShop();
  expect(screen.getByRole("button", { name: "Bag 0" })).toBeVisible();
  expect(localStorage.getItem("everyday-bag")).toBeNull();
});
