import { createApp } from 'vue'
import router from './lib/router.js'
import credshed from './credshed.vue'
import mixin from './lib/mixin.js'


const app = createApp(credshed)

app.mixin(mixin)

//const credshed_app = app.component('credshed', credshed)
//app.config.globalProperties.$hostname = 
app.use(router).mount('#credshed')