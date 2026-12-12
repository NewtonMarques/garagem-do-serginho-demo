const catalog = [
  { name:'Cerveja Lager', category:'Cervejas', price:449, unit:'Lata 350 ml', image:'lager' },
  { name:'Cerveja Pilsen', category:'Cervejas', price:649, unit:'Lata 473 ml', image:'green-lager' },
  { name:'Refrigerante Cola', category:'Refrigerantes', price:1199, unit:'Garrafa 2 L', image:'cola' },
  { name:'Refrigerante Limão', category:'Refrigerantes', price:379, unit:'Lata 350 ml', image:'lime' },
  { name:'Carvão para churrasco', category:'Carvão', price:2490, unit:'Saco 5 kg', image:'charcoal' },
  { name:'Gás de cozinha', category:'Gás', price:11500, unit:'Botijão P13', image:'gas' }
];
const all = 'Mais pedidos';
const categories = [all, ...new Set(catalog.map(product => product.category))];
const money = cents => new Intl.NumberFormat('pt-BR',{ style:'currency',currency:'BRL' }).format(cents/100);
const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').trim().toLowerCase();
const get = id => document.getElementById(id);
const cart = new Map();
const cartDialog = get('cart-dialog');
const successDialog = get('success-dialog');
const delivery = 500;
let category = all;

function totals() {
  let count = 0;
  let subtotal = 0;
  for (const [id, quantity] of cart) {
    count += quantity;
    subtotal += quantity * catalog[id].price;
  }
  return { count, subtotal, total:subtotal + (count ? delivery : 0) };
}

function controls(id) {
  const product = catalog[id];
  const quantity = cart.get(id) || 0;
  const plus = `<button type="button" class="${quantity ? 'icon-button' : 'add-button'}" data-product-id="${id}" data-delta="1" aria-label="Adicionar ${product.name}" ${quantity >= 99 ? 'disabled' : ''}>+</button>`;
  if (!quantity) return plus;
  return `<div class="stepper"><button type="button" class="icon-button" data-product-id="${id}" data-delta="-1" aria-label="Remover uma unidade de ${product.name}">−</button><span>${quantity}</span>${plus}</div>`;
}

function drawCatalog() {
  const search = normalize(get('search').value);
  const ids = catalog.map((_,id) => id).filter(id => {
    const product = catalog[id];
    return (!search && (category === all || product.category === category))
      || (search && normalize(product.name + ' ' + product.category).includes(search));
  });
  get('categories').innerHTML = categories.map((name,id) => `<button type="button" class="chip ${!search && name === category ? 'active' : ''}" data-category="${id}" aria-pressed="${!search && name === category}">${name}</button>`).join('');
  get('category-title').textContent = search ? 'Resultados da busca' : category;
  get('product-count').textContent = `${ids.length} ${ids.length === 1 ? 'produto' : 'produtos'}`;
  get('products').innerHTML = ids.map(id => {
    const product = catalog[id];
    return `<article class="product-card" data-card="${id}">
      <div class="product-media"><img class="product-photo" src="./assets/${product.image}.webp" alt=""></div>
      <div class="product-info"><div class="product-label"><strong>${product.name}</strong><small>${product.unit}</small></div>
      <div class="product-bottom"><b>${money(product.price)}</b><div class="product-controls">${controls(id)}</div></div></div>
    </article>`;
  }).join('') || '<section class="empty"><h3>Nenhum produto encontrado</h3><p>Tente buscar por outro nome.</p></section>';
}

function drawCart() {
  const { count, subtotal, total } = totals();
  document.body.classList.toggle('has-cart', Boolean(count));
  get('cart-bar').hidden = !count;
  get('cart-count').textContent = `${count} ${count === 1 ? 'item' : 'itens'}`;
  get('cart-subtotal').textContent = money(subtotal);
  get('cart-lines').innerHTML = [...cart].map(([id,quantity]) => {
    const product = catalog[id];
    return `<div class="basket-line"><img class="thumb" src="./assets/${product.image}.webp" alt=""><div><strong>${product.name}</strong><small>${money(quantity * product.price)}</small></div>${controls(id)}</div>`;
  }).join('') || '<p>Seu carrinho está vazio.</p>';
  get('cart-totals').innerHTML = `<div><span>Subtotal</span><strong>${money(subtotal)}</strong></div>
    <div><span>Entrega simulada</span><strong>${money(count ? delivery : 0)}</strong></div>
    <div class="grand"><span>Total</span><strong>${money(total)}</strong></div>`;
  get('simulate').disabled = !count;
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { category:categoryId, productId, delta } = button.dataset;
  if (categoryId !== undefined) {
    category = categories[Number(categoryId)];
    get('search').value = '';
    drawCatalog();
    get('categories').querySelector(`[data-category="${categoryId}"]`)?.focus({ preventScroll:true });
  }
  if (productId !== undefined) {
    const id = Number(productId);
    const quantity = Math.max(0, Math.min(99, (cart.get(id) || 0) + Number(delta)));
    if (quantity) cart.set(id,quantity);
    else cart.delete(id);
    const productControls = document.querySelector(`[data-card="${id}"] .product-controls`);
    if (productControls) productControls.innerHTML = controls(id);
    drawCart();
    const region = cartDialog.open ? cartDialog : productControls;
    const focus = region?.querySelector(`[data-product-id="${id}"][data-delta="${delta}"]:not(:disabled)`)
      || region?.querySelector(`[data-product-id="${id}"]:not(:disabled)`)
      || (cartDialog.open ? get('close-cart') : null);
    focus?.focus({ preventScroll:true });
  }
});
get('search').addEventListener('input',drawCatalog);
get('open-cart').onclick = () => { drawCart(); cartDialog.showModal(); };
get('close-cart').onclick = () => cartDialog.close();
get('simulate').onclick = () => {
  get('success-amount').textContent = 'Total fictício de ' + money(totals().total) + '.';
  cart.clear();
  cartDialog.close();
  drawCatalog();
  drawCart();
  successDialog.showModal();
};
get('close-success').onclick = () => {
  successDialog.close();
  get('search').focus({ preventScroll:true });
};
drawCatalog();
drawCart();
