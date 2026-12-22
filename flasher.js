import "/lib/beer.min.js";
import { createApp } from "/lib/vue.min.js";
import ReadMore from '/lib/overflow.vue.js';
import { createSetup } from '/js/app.js?v=20261219e';
import { loadCatalog } from '/js/catalog.js';

const config = await loadCatalog();

createApp({
  setup: createSetup(config),
  components: { ReadMore },
}).mount('#app');
