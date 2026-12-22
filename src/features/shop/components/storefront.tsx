"use client";

import Link from "next/link";
import { categories, MAX_QUANTITY, money } from "../domain/shop";
import { useStorefront } from "../hooks/use-storefront";
import ProductArt from "./product-art";
import { Icon } from "./shop-icons";
import ShopDialog from "./shop-dialog";
import "./storefront.css";

function CartConflictPrompt({ canUseOther, disabled, onChoose }: {
  canUseOther: boolean; disabled: boolean; onChoose: (useOther: boolean) => void;
}) {
  return <div className="empty-state" role="alert">
    <p>{canUseOther ? "Your bag changed in another tab. Choose which bag to keep." : "The other tab saved an invalid bag. Keep this bag to replace it."}</p>
    <button type="button" className="text-button" disabled={disabled || !canUseOther} onClick={() => onChoose(true)}>Use other tab&apos;s bag</button>
    <button type="button" className="text-button" disabled={disabled} onClick={() => onChoose(false)}>Keep this bag</button>
  </div>;
}

export default function Storefront() {
  const {
    products, loading, loadError, query, setQuery, category, setCategory, sort, setSort,
    cart, notice, setNotice, cartConflict, resolveCartConflict, bagOpen, selected, setSelected,
    checkout, setCheckout, customer, updateCustomer, submitting, checkoutError, orderConflict, startNewOrder,
    retryWarning, receipt, receiptWarning, cartProducts, itemCount, subtotal, shipping, visible,
    addToCart, decreaseFromCart, removeFromCart, placeOrder, openBag, closeBag, showAllProducts, retry,
  } = useStorefront();

  return (
    <div className="shop">
      <div className="announcement"><span>Thoughtfully chosen. Made for everyday.</span><span>Free shipping on orders $100+ <Icon name="arrow" size={14} /></span></div>
      <header className="shop-header">
        <Link href="/" className="brand" aria-label="next_ecart home"><span className="brand-mark" aria-hidden="true">n.</span>next_ecart<span className="brand-dot">.</span></Link>
        <nav aria-label="Main navigation"><a href="#collection" className="nav-active" onClick={showAllProducts}>Shop all</a><a href="#collection" onClick={() => { setQuery(""); setCategory("Home & Living"); }}>Home & living</a><a href="#our-story">Our story</a></nav>
        <div className="header-actions"><Link href="/login" className="account-link">Demo sign in</Link><button className="bag-button" onClick={openBag} disabled={loading}><Icon name="bag" /><span>Bag</span><span className="bag-count">{itemCount}</span></button></div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy"><p className="eyebrow"><span /> LESS, BUT BETTER</p><h1>Good things.<br />Everyday living.</h1><p>A little more intention. A lot more everyday.<br className="desktop-break" /> Discover considered essentials for the way you live.</p><a className="primary-button" href="#collection">Explore the collection <Icon name="arrow" size={18} /></a><div className="hero-note"><span className="small-star">*</span> Good design. Honest prices. Nothing extra.</div></div>
          <div className="hero-visual"><span className="hero-orbit" /><span className="hero-label">THE NEXT_ECART EDIT &mdash; VOL. 01</span><div className="hero-art"><ProductArt kind="headphones" color="#485b47" /></div><div className="hero-product"><div><span>Meet your new everyday.</span><strong>Sound One Headphones</strong></div><a href="#collection" aria-label="Shop headphones" onClick={() => { setCategory("Electronics"); setQuery("Sound One"); }}><Icon name="arrow" /></a></div><span className="hero-spark">+</span></div>
        </section>

        <section className="benefits" aria-label="Shopping benefits">
          <div><Icon name="truck" /><span>Free shipping <small>On orders $100+</small></span></div>
          <div><Icon name="leaf" /><span>Thoughtfully selected <small>Only the good stuff</small></span></div>
          <div><Icon name="return" /><span>Simple by design <small>Less noise, more everyday</small></span></div>
        </section>

        <section id="collection" className="collection">
          <div className="collection-heading"><div><p className="eyebrow">THE GOOD STUFF</p><h2>Your everyday, upgraded<span>.</span></h2></div><p>Small details. Big difference.</p></div>
          <div className="collection-controls">
            <div className="category-tabs" role="group" aria-label="Product categories">{categories.map((entry) => <button key={entry} className={entry === category ? "active" : ""} aria-pressed={entry === category} onClick={() => setCategory(entry)}>{entry === "All" ? "All products" : entry}</button>)}</div>
            <label className="search-field"><Icon name="search" size={17} /><input type="search" aria-label="Search products" placeholder="Find your everyday" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          </div>
          <div className="results-bar"><span>{loading ? "Finding the good stuff..." : `${visible.length} considered essentials`}</span><label>Sort by: <select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
          {loading && <div className="product-grid" aria-label="Loading products" aria-busy="true">{[1, 2, 3, 4].map((n) => <div key={n} className="product-skeleton" />)}</div>}
          {loadError && <div className="empty-state" role="alert"><h3>The collection is taking a moment.</h3><p>{loadError}</p><button className="primary-button" onClick={retry}>Try again <Icon name="arrow" size={17} /></button></div>}
          {!loading && !loadError && visible.length === 0 && <div className="empty-state"><h3>{products.length ? "No everyday finds just yet." : "The shelves are being prepared."}</h3><p>{products.length ? "Try another search or explore the full collection." : "Run the catalog seed command to add the first collection."}</p>{products.length > 0 && <button className="text-button" onClick={() => { setQuery(""); setCategory("All"); }}>Clear filters</button>}</div>}
          {!loading && !loadError && <div className="product-grid">{visible.map((product) => <article className="product-card" key={product.id}>
            <div className="product-image" style={{ background: product.background }}>
              {product.badge && <span className={`product-badge ${product.badge === "New arrival" ? "badge-new" : ""}`}>{product.badge}</span>}
              <button className="product-preview" onClick={() => setSelected(product)} aria-label={`View ${product.name}`}><ProductArt kind={product.kind} color={product.color} /></button>
              <button className="add-button" onClick={() => addToCart(product)} aria-label={`Add ${product.name} to bag`} disabled={Boolean(cartConflict) || cart.some((item) => item.productId === product.id && item.quantity >= MAX_QUANTITY)}><Icon name="plus" size={18} /></button>
            </div><div className="product-meta"><span>{product.category}</span><span className="product-rating"><span aria-hidden="true">&#9733;</span> next_ecart approved</span></div>
            <div className="product-title"><button onClick={() => setSelected(product)}>{product.name}</button><span>{money(product.price)}</span></div>
          </article>)}</div>}
        </section>

        <section id="our-story" className="story"><div className="story-symbol"><Icon name="leaf" size={50} /></div><div><p className="eyebrow">A LITTLE MORE INTENTION</p><h2>Fewer things. Better things.</h2><p>We believe the things you use every day should feel a little special.<br className="desktop-break" /> Nothing complicated. Just useful, beautiful essentials you&apos;ll reach for again and again.</p></div><a href="#collection">Find your everyday <Icon name="arrow" size={18} /></a></section>
      </main>
      <footer className="shop-footer"><Link href="/" className="brand" aria-label="next_ecart home">next_ecart<span className="brand-dot">.</span></Link><p>Good things for the everyday.</p><span>&copy; next_ecart &middot; A demo store. No real payments.</span><a href="#collection">Back to the good stuff &uarr;</a></footer>
      <div className="shop-notice" role="status" aria-live="polite">{notice && <><Icon name="check" size={17} /><span>{notice}</span><button aria-label="Dismiss notification" onClick={() => setNotice("")}><Icon name="close" size={16} /></button></>}</div>
      {cartConflict && !bagOpen && !selected && <CartConflictPrompt canUseOther={Boolean(cartConflict.items)} disabled={submitting} onChoose={resolveCartConflict} />}

      {selected && <ShopDialog title={selected.name} onClose={() => setSelected(null)} wide>{cartConflict && <CartConflictPrompt canUseOther={Boolean(cartConflict.items)} disabled={submitting} onChoose={resolveCartConflict} />}<div className="detail-layout"><div className="detail-art" style={{ background: selected.background }}><ProductArt kind={selected.kind} color={selected.color} /></div><div className="detail-copy"><p className="eyebrow">{selected.category}</p><h3>{selected.name}</h3><strong>{money(selected.price)}</strong><p>{selected.description}</p><p className="muted">Free shipping from $100. All prices in USD.</p><button className="primary-button" disabled={Boolean(cartConflict)} onClick={() => { addToCart(selected); setSelected(null); }}>Add to bag <Icon name="plus" size={18} /></button></div></div></ShopDialog>}
      {bagOpen && <ShopDialog title={receipt ? "A good choice." : checkout ? "Make it yours." : `Your bag (${itemCount})`} onClose={closeBag} busy={submitting}>
        {cartConflict && <CartConflictPrompt canUseOther={Boolean(cartConflict.items)} disabled={submitting} onChoose={resolveCartConflict} />}
        {receipt ? <div className="order-success"><span className="success-icon"><Icon name="check" size={30} /></span><h3>You&apos;re all set.</h3><p>Your demo order has been saved. No payment was collected.</p>{cartConflict && <p role="alert" className="checkout-error">Your order is confirmed. Your bag changed in another tab; choose which bag to keep.</p>}{receiptWarning && <p role="alert" className="checkout-error">{receiptWarning}</p>}<dl><div><dt>Order reference</dt><dd>{receipt.id}</dd></div><div><dt>Total</dt><dd>{money(receipt.total)}</dd></div></dl><button className="primary-button" onClick={closeBag}>Keep exploring <Icon name="arrow" size={18} /></button></div> :
          cart.length === 0 ? <div className="empty-state"><Icon name="bag" size={40} /><h3>Room for something good.</h3><p>Your bag is empty. Let&apos;s find your new everyday.</p><button className="primary-button" onClick={closeBag}>Explore the collection <Icon name="arrow" size={18} /></button></div> :
            <>{!checkout && <div className="cart-items">{cartProducts.map(({ product, quantity }) => <div className="cart-item" key={product.id}><div className="cart-art" style={{ background: product.background }}><ProductArt kind={product.kind} color={product.color} /></div><div className="cart-item-info"><h3>{product.name}</h3><p>{money(product.price)}</p><div className="quantity"><button aria-label={`Decrease ${product.name} quantity`} disabled={quantity <= 1 || Boolean(cartConflict)} onClick={() => decreaseFromCart(product.id)}><Icon name="minus" size={14} /></button><span aria-label={`${product.name} quantity`}>{quantity}</span><button aria-label={`Increase ${product.name} quantity`} disabled={quantity >= MAX_QUANTITY || Boolean(cartConflict)} onClick={() => addToCart(product)}><Icon name="plus" size={14} /></button></div></div><button className="remove-button" disabled={Boolean(cartConflict)} aria-label={`Remove ${product.name}`} onClick={() => removeFromCart(product.id)}>Remove</button></div>)}</div>}
              <div className="order-totals"><div><span>Subtotal</span><span>{money(subtotal)}</span></div><div><span>Shipping</span><span>{shipping === 0 ? "On us" : money(shipping)}</span></div><div className="grand-total"><strong>Total</strong><strong>{money(subtotal + shipping)}</strong></div></div>
              {!checkout ? <><p className="shipping-note">{shipping ? `You're ${money(10000 - subtotal)} away from free shipping.` : "A little extra good: your shipping is on us."}</p><button className="primary-button full-width" disabled={Boolean(cartConflict)} onClick={() => setCheckout(true)}>Continue to checkout <Icon name="arrow" size={18} /></button><p className="checkout-disclaimer">Demo checkout &middot; No payment required</p></> :
                <form onSubmit={placeOrder} className="checkout-form"><p className="muted">Guest checkout. Use sample details for this demo; no payment is collected.</p><fieldset disabled={submitting}><legend>Contact & shipping</legend><label>Full name<input name="name" autoComplete="name" required maxLength={200} value={customer.name} onChange={(event) => updateCustomer("name", event.target.value)} /></label><label>Email address<input name="email" type="email" autoComplete="email" required maxLength={200} value={customer.email} onChange={(event) => updateCustomer("email", event.target.value)} /></label><label>Street address<input name="address" autoComplete="street-address" required maxLength={200} value={customer.address} onChange={(event) => updateCustomer("address", event.target.value)} /></label><div className="form-row"><label>City<input name="city" autoComplete="address-level2" required maxLength={200} value={customer.city} onChange={(event) => updateCustomer("city", event.target.value)} /></label><label>Postal code<input name="postalCode" autoComplete="postal-code" required maxLength={200} value={customer.postalCode} onChange={(event) => updateCustomer("postalCode", event.target.value)} /></label></div></fieldset>{checkoutError && <p role="alert" className="checkout-error">{checkoutError}</p>}{retryWarning && <p role="status">{retryWarning}</p>}{orderConflict && <button type="button" className="text-button" disabled={submitting} onClick={startNewOrder}>Start a new order</button>}<button type="submit" className="primary-button full-width" disabled={submitting || Boolean(cartConflict)}>{submitting ? "Placing your order..." : `Place demo order \u00b7 ${money(subtotal + shipping)}`}<Icon name="arrow" size={18} /></button><button type="button" disabled={submitting} className="text-button" onClick={() => setCheckout(false)}>Back to bag</button></form>}
            </>}
      </ShopDialog>}
    </div>
  );
}
