# credshed-gui

A Vue.js frontend for the [credshed api](https://github.com/blacklanternsecurity/credshed-api)

![credshed vue.js frontend](https://user-images.githubusercontent.com/20261699/106053748-27548980-60b9-11eb-90d6-b691dcc43054.png)

## Deployment

* Install node.js 22.13 or later from nodejs.org or nvm (distribution packages tend to be older)

* Clone repo
~~~
$ git clone https://github.com/blacklanternsecurity.com/credshed-gui && cd credshed-gui
~~~

* Install vue dependencies
~~~
$ npm install
~~~

* Set credshed API URL in .env (`VITE_API_URL`)

* Test app (`npm run dev` forwards `/api` to `CREDSHED_API_PROXY`, default `http://127.0.0.1:8787`; `node tests/mock-api/server.mjs` serves synthetic data there)
~~~
$ npm run dev
~~~

* Build for production
~~~
$ npm run build
~~~