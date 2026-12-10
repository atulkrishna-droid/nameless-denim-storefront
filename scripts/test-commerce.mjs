import assert from 'node:assert/strict';
import { makeCartLine, makePresentationCartLine, addCartLine, changeCartVariant, updateCartQuantity, removeCartLine, cartLineTotalInr, cartSubtotal, cartItemCount, validateCartLines, readCart, readPresentationCart, writeCart, writePresentationCart, CART_STORAGE_KEY, PRESENTATION_CART_STORAGE_KEY, MAX_CART_QUANTITY, CartAddSubmissionGuard } from '../src/services/cart.ts';
import { toggleWishlistValue } from '../src/services/wishlist.ts';
import { sourceCatalogueProducts } from '../src/data/sourceCatalogue.ts';
import { isVariantPurchasable } from '../server/src/modules/cart/router.ts';
import { productPurchaseReady } from '../server/src/modules/products/router.ts';

function productFixture() {
  return {
    id: 'approved-test', name: 'Approved test denim', slug: 'approved-test-denim', approval: 'approved',
    collection: 'denim-jeans', collectionVerification: 'verified', fits: [], fitVerification: 'unavailable',
    currentPriceInr: 1799, currentPriceVerification: 'verified', originalPriceInr: null, originalPriceVerification: 'unavailable',
    description: null, descriptionVerification: 'unavailable', colour: null, wash: null, colourVerification: 'unavailable', washVerification: 'unavailable',
    images: [], variants: [28, 30].map((size) => ({ size, sku: `T-${size}`, stock: 'in-stock', verification: 'verified' })),
    fabric: null, composition: null, fabricVerification: 'unavailable', compositionVerification: 'unavailable', careInstructions: null, careVerification: 'unavailable', sizeGuide: null, newArrivalDate: null, newArrivalDateVerification: 'unavailable',
  };
}

const product = productFixture();
const size28 = makeCartLine(product, product.variants[0]);
const size30 = makeCartLine(product, product.variants[1]);
assert.ok(size28 && size30);
assert.equal(addCartLine([], size28).length, 1, 'adds a valid product variant');
assert.equal(makeCartLine(product, null), null, 'rejects a missing size variant');
assert.equal(makeCartLine(product, { ...product.variants[0], size: 29 }), null, 'rejects a variant not belonging to the product');
assert.equal(makeCartLine(product, product.variants[0], MAX_CART_QUANTITY + 1), null, 'rejects quantities above the shared cart limit');
assert.notEqual(size28.key, size30.key, 'different sizes use different cart lines');
assert.equal(changeCartVariant([{ ...size28, quantity: 3 }], size28.key, size30)[0].selectedSize, 30, 'changes to an available size variant');
assert.equal(changeCartVariant([{ ...size28, quantity: 3 }], size28.key, size30)[0].quantity, 3, 'size edit preserves quantity');
assert.equal(addCartLine([size28], size28)[0].quantity, 2, 'same size increments existing line');
const addGuard = new CartAddSubmissionGuard(450);
assert.equal(addGuard.acquire(`real:${size28.key}`, 1000), true, 'first add attempt acquires its lock');
assert.equal(addGuard.acquire(`real:${size28.key}`, 1100), false, 'rapid duplicate submission is suppressed');
assert.equal(addGuard.acquire(`real:${size28.key}`, 1500), true, 'an intentional later add is allowed');
assert.equal(addGuard.acquire(`presentation:${size28.key}`, 1500), true, 'presentation and real add guards remain separate');
assert.equal(addCartLine([{ ...size28, quantity: MAX_CART_QUANTITY }], size28)[0].quantity, MAX_CART_QUANTITY, 'same-variant additions cannot exceed the cart quantity limit');
assert.equal(updateCartQuantity([size28], size28.key, 4)[0].quantity, 4, 'updates quantity');
assert.equal(updateCartQuantity([size28], size28.key, 3)[0].quantity, 3, 'decreases quantity');
assert.equal(updateCartQuantity([size28], size28.key, MAX_CART_QUANTITY + 1)[0].quantity, 1, 'rejects quantity updates above the limit');
assert.equal(updateCartQuantity([size28], size28.key, 0).length, 0, 'zero quantity removes line');
assert.equal(removeCartLine([size28], size28.key).length, 0, 'removes line');
assert.equal(cartSubtotal([size28, size30]), 3598, 'calculates subtotal');
assert.equal(cartLineTotalInr({ ...size28, quantity: 2 }), 3598, 'calculates an individual line total');
assert.equal(cartItemCount([size28, { ...size30, quantity: 3 }]), 4, 'bag count adds quantities across distinct variants');
const decimalLine = { ...size28, unitPriceInr: 19.99, quantity: 2 };
assert.equal(cartSubtotal([decimalLine]), 39.98, 'calculates decimal INR totals using integer paise');
assert.equal(makeCartLine({ ...product, currentPriceVerification: 'pending' }, product.variants[0]), null, 'rejects unverified price');
assert.equal(makeCartLine(product, { ...product.variants[0], stock: 'unknown' }), null, 'rejects unknown inventory');
assert.equal(validateCartLines([size28, { ...size30, quantity: 0 }, null], [product]).length, 1, 'drops invalid stored lines');
assert.deepEqual(readCart([product], { getItem: () => '{bad', setItem() {} }), [], 'invalid stored JSON becomes empty');
let cartStorageValue = null;
const realCartStorage = { getItem: (key) => key === CART_STORAGE_KEY ? cartStorageValue : null, setItem: (key, value) => { if (key === CART_STORAGE_KEY) cartStorageValue = value; } };
writeCart([size28], realCartStorage);
assert.deepEqual(readCart([product], realCartStorage), [size28], 'written bag survives reload and revalidates against the current catalogue');
assert.equal(readCart([], { getItem: () => JSON.stringify([size28]), setItem() {} }).length, 0, 'unavailable product is removed on catalogue revalidation');
assert.equal(CART_STORAGE_KEY, 'nameless-denim-cart-v1');
const sourceProduct = sourceCatalogueProducts[0];
const sourceSize = sourceProduct.variants[0].size;
const previewLine = makePresentationCartLine(sourceProduct, sourceSize, 2);
assert.ok(previewLine, 'creates a source snapshot presentation line');
assert.equal(previewLine.availability, 'presentation-only', 'presentation line cannot be mistaken for live stock');
assert.equal(previewLine.sku, null, 'snapshot lines never invent an SKU');
assert.equal(makeCartLine(sourceProduct, sourceProduct.variants[0]), null, 'real cart rejects pending source snapshot product');
assert.equal(validateCartLines([previewLine], sourceCatalogueProducts).length, 0, 'real cart validation rejects presentation-only lines');
let previewStorageValue = null;
const storage = { getItem: (key) => key === PRESENTATION_CART_STORAGE_KEY ? previewStorageValue : null, setItem: (key, value) => { if (key === PRESENTATION_CART_STORAGE_KEY) previewStorageValue = value; } };
writePresentationCart([previewLine], storage);
assert.deepEqual(readPresentationCart(sourceCatalogueProducts, storage), [previewLine], 'presentation cart persists and revalidates after refresh');
assert.equal(cartSubtotal([previewLine]), sourceProduct.currentPriceInr * 2, 'presentation subtotal uses captured price and quantity');
assert.equal(PRESENTATION_CART_STORAGE_KEY !== CART_STORAGE_KEY, true, 'presentation and real bags use distinct persistence keys');
assert.deepEqual(readPresentationCart(sourceCatalogueProducts, { getItem: () => '{bad', setItem() {} }), [], 'corrupt presentation storage safely restores as empty');
const purchasableVariant = { sku: 'LIVE-SKU', verification: 'VERIFIED', inventoryVerification: 'VERIFIED', availability: 'AVAILABLE', stockQuantity: 2 };
assert.equal(isVariantPurchasable(purchasableVariant), true, 'backend accepts only a verified available variant with SKU and stock');
assert.equal(isVariantPurchasable({ ...purchasableVariant, stockQuantity: 0 }), false, 'backend rejects empty inventory');
assert.equal(isVariantPurchasable({ ...purchasableVariant, inventoryVerification: 'UNKNOWN' }), false, 'backend rejects unverified inventory');
assert.equal(isVariantPurchasable({ ...purchasableVariant, sku: null }), false, 'backend rejects a variant without SKU');
assert.equal(isVariantPurchasable({ ...purchasableVariant, stockQuantity: 1.5 }), false, 'backend rejects non-integer stock values');
const readyProduct = { approvalStatus: 'APPROVED', publicationStatus: 'PUBLISHED', collectionVerification: 'VERIFIED', currentPriceVerification: 'VERIFIED', currentPriceInr: '100.00', images: [{ permission: 'APPROVED' }] };
assert.equal(productPurchaseReady(readyProduct), true, 'backend requires approved publication, verified price/collection and an approved image');
assert.equal(productPurchaseReady({ ...readyProduct, currentPriceVerification: 'PENDING' }), false, 'backend rejects unverified transaction price');
assert.equal(productPurchaseReady({ ...readyProduct, images: [] }), false, 'backend rejects products without an approved product image');
assert.equal(productPurchaseReady({ ...readyProduct, currentPriceInr: 'Infinity' }), false, 'backend rejects non-finite transaction prices');
assert.deepEqual(toggleWishlistValue(['a'], 'b'), ['a', 'b'], 'adds a wishlist item once');
assert.deepEqual(toggleWishlistValue(['a', 'b'], 'a'), ['b'], 'removes a wishlist item');
assert.deepEqual(toggleWishlistValue(['a', 'a'], 'b'), ['a', 'b'], 'deduplicates wishlist state');
console.log('51 commerce and backend purchase-gate assertions passed');
