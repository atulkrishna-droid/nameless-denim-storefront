const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  module._compile(output, filename);
};

const { makeCartLine, addCartLine, changeCartVariant, updateCartQuantity, removeCartLine, cartSubtotal, validateCartLines, readCart, CART_STORAGE_KEY } = require('../src/services/cart.ts');
const { toggleWishlistValue } = require('../src/services/wishlist.ts');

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
assert.notEqual(size28.key, size30.key, 'different sizes use different cart lines');
assert.equal(changeCartVariant([{ ...size28, quantity: 3 }], size28.key, size30)[0].selectedSize, 30, 'changes to an available size variant');
assert.equal(changeCartVariant([{ ...size28, quantity: 3 }], size28.key, size30)[0].quantity, 3, 'size edit preserves quantity');
assert.equal(addCartLine([size28], size28)[0].quantity, 2, 'same size increments existing line');
assert.equal(updateCartQuantity([size28], size28.key, 4)[0].quantity, 4, 'updates quantity');
assert.equal(updateCartQuantity([size28], size28.key, 0).length, 0, 'zero quantity removes line');
assert.equal(removeCartLine([size28], size28.key).length, 0, 'removes line');
assert.equal(cartSubtotal([size28, size30]), 3598, 'calculates subtotal');
assert.equal(makeCartLine({ ...product, currentPriceVerification: 'pending' }, product.variants[0]), null, 'rejects unverified price');
assert.equal(makeCartLine(product, { ...product.variants[0], stock: 'unknown' }), null, 'rejects unknown inventory');
assert.equal(validateCartLines([size28, { ...size30, quantity: 0 }, null], [product]).length, 1, 'drops invalid stored lines');
assert.deepEqual(readCart([product], { getItem: () => '{bad', setItem() {} }), [], 'invalid stored JSON becomes empty');
assert.deepEqual(readCart([product], { getItem: () => JSON.stringify([size28]), setItem() {} }), [size28], 'valid stored record revalidates');
assert.equal(readCart([], { getItem: () => JSON.stringify([size28]), setItem() {} }).length, 0, 'unavailable product is removed on catalogue revalidation');
assert.equal(CART_STORAGE_KEY, 'nameless-denim-cart-v1');
assert.deepEqual(toggleWishlistValue(['a'], 'b'), ['a', 'b'], 'adds a wishlist item once');
assert.deepEqual(toggleWishlistValue(['a', 'b'], 'a'), ['b'], 'removes a wishlist item');
assert.deepEqual(toggleWishlistValue(['a', 'a'], 'b'), ['a', 'b'], 'deduplicates wishlist state');
console.log('19 commerce assertions passed');
