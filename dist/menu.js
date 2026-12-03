const menuPrices = {
  "menu-breakfast": [
    ["Shakshuka", "$13"],
    ["Sunny-side-up eggs with vegetables", "$8"],
    ["Sweet potato waffles with salmon Benedict", "$13"],
    ["Croissant with lightly salted salmon and poached egg", "$14"],
    ["Lazy dumplings with seasonal fruits", "$12"],
    ["Ukrainian-style syrnyky", "$12"],
    ["Classic pancakes (blini), 5 pieces", "$12"],
    ["Blini with sour cream, jam, or honey", "$14"],
    ["Blini with red caviar", "$20"],
    ["Sweet potato waffles with guacamole", "$10"],
    ["Zucchini fritters with salmon", "$13"]
  ],
  "menu-soups": [
    ["Meatball soup", "$10"],
    ["Fisherman’s soup (three fish)", "$13"],
    ["Mushroom soup", "$12"],
    ["Borscht", "$13"],
    ["Chicken noodle soup", "$10"]
  ],
  "menu-salads": [
    ["Cesar’s salad", "$17"],
    ["Salmon and asparagus salad", "$15"],
    ["Grilled vegetable salad", "$14"],
    ["“Dacha” salad", "$20"],
    ["Greek salad", "$15"],
    ["Assorted pickles", "$20"],
    ["Home-style green salad", "$13"],
    ["Olivier salad", "$15"]
  ],
  "menu-dumplings": [
    ["Chicken dumplings (pelmeni)", "$15"],
    ["Chebureki", "$6"],
    ["Potato dumplings", "$15"],
    ["Cherry dumplings", "$18"],
    ["Cheese dumplings", "$15"],
    ["Khachapuri", "$18"]
  ],
  "menu-pasta": [
    ["Truffle mushroom pasta", "$15"],
    ["Salmon pasta in cream sauce", "$20"],
    ["Chicken pasta", "$18"],
    ["Shrimp pasta in tomato sauce", "$21"]
  ],
  "menu-entrees": [
    ["Fried fish platter for two", "$49"],
    ["Fried fish platter for four", "$80"],
    ["Chicken Tabak", "$20"],
    ["Large oven-roasted branzino with vegetables", "$39"],
    ["Beef Stroganoff", "$21"],
    ["Zharkoe", "$22"],
    ["Stuffed cabbage rolls", "$18"],
    ["Fried liver cubes with salad", "$18"],
    ["Herring with potatoes", "$17"]
  ]
};

function createPriceList(categoryId) {
  const list = document.createElement('dl');
  list.className = 'menu-price-list';
  for (const [dish, price] of menuPrices[categoryId]) {
    const row = document.createElement('div');
    const name = document.createElement('dt');
    const amount = document.createElement('dd');
    name.textContent = dish;
    amount.textContent = price;
    row.append(name, amount);
    list.append(row);
  }
  return list;
}

const viewer = document.querySelector('.menu-viewer');
const cards = Array.from(document.querySelectorAll('.menu-page-card'));

if (typeof viewer?.showModal === 'function') {
  const title = viewer.querySelector('#viewer-title');
  const photo = viewer.querySelector('#viewer-image');
  const canvas = viewer.querySelector('.viewer-canvas');
  const zoom = viewer.querySelector('.viewer-zoom');
  const prices = viewer.querySelector('.viewer-prices');
  const previous = viewer.querySelector('.viewer-prev');
  const next = viewer.querySelector('.viewer-next');
  let currentPage = 0;
  let opener;

  function setZoom(enlarged) {
    canvas.classList.toggle('is-zoomed', enlarged);
    canvas.scrollTo(0, 0);
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.querySelector('span').textContent = enlarged ? 'Fit photo' : 'Zoom in';
  }

  function displayPage(index) {
    currentPage = index;
    const card = cards[index];
    const name = card.querySelector('h3').textContent.trim();
    title.textContent = name;
    photo.src = card.querySelector('.menu-page-link').href;
    photo.alt = 'Printed menu page for ' + name;
    prices.replaceChildren(createPriceList(card.id));
    previous.disabled = index === 0;
    next.disabled = index === cards.length - 1;
    setZoom(false);
    viewer.scrollTop = 0;
  }

  cards.forEach((card, index) => {
    const link = card.querySelector('.menu-page-link');
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      displayPage(index);
      viewer.showModal();
      document.documentElement.classList.add('menu-viewer-open');
    });
  });

  zoom.addEventListener('click', () => {
    const enlarge = !canvas.classList.contains('is-zoomed');
    setZoom(enlarge);
    if (enlarge) canvas.focus({ preventScroll: true });
  });
  function turnPage(step) {
    displayPage(currentPage + step);
    title.focus({ preventScroll: true });
  }

  previous.addEventListener('click', () => turnPage(-1));
  next.addEventListener('click', () => turnPage(1));
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    document.documentElement.classList.remove('menu-viewer-open');
    opener?.focus({ preventScroll: true });
  });
}

const homeMenu = document.querySelector('.home-menu');

if (homeMenu) {
  const tabList = homeMenu.querySelector('.home-menu-tabs');
  const tabs = Array.from(tabList.querySelectorAll('.menu-tab'));
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));

  function selectCategory(index) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
  }

  function selectFromAddress() {
    const index = tabs.findIndex(tab => tab.hash === window.location.hash);
    if (index >= 0) selectCategory(index);
  }

  function chooseCategory(index) {
    selectCategory(index);
    history.replaceState(history.state, '', tabs[index].hash);
  }

  tabList.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    const panel = panels[index];
    panel.querySelector('.home-prices').append(createPriceList(panel.id));
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    tab.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      chooseCategory(index);
    });
  });

  tabList.addEventListener('keydown', event => {
    const index = tabs.indexOf(event.target);
    if (index < 0) return;
    const last = tabs.length - 1;
    const targets = {
      ArrowLeft: (index + last) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: last
    };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    const target = targets[event.key];
    chooseCategory(target);
    tabs[target].focus({ preventScroll: true });
  });

  selectCategory(0);
  selectFromAddress();
  homeMenu.classList.add('has-tabs');
  window.addEventListener('hashchange', selectFromAddress);
}
