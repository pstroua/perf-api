// Script généré par postman-to-k6, modifié pour un test de charge
import "./libs/shim/core.js";    // émulation de Postman (pm.*) : ne pas toucher
import "./libs/shim/expect.js";  // assertions pm.expect
import "./libs/shim/urijs.js";   // gestion des URL
import { sleep } from 'k6';

// MODIFIÉ : seul ce bloc change selon le type de test
export let options = {
  maxRedirects: 4,                      // conservé du script généré
  stages: [                             // test de charge : paliers
    { duration: '2m', target: 20 },     // monter à 20 utilisateurs
    { duration: '5m', target: 20 },     // maintenir 20 utilisateurs
    { duration: '1m', target: 0 },      // redescendre à 0
  ],
  tags: { type_test: 'charge' },        // étiquette des mesures
  thresholds: {
  http_req_duration: ['p(95)<800', 'p(99)<1500'],
  http_req_failed: ['rate<0.01'],
  checks:['rate>0.99'],
    },
};

const Request = Symbol.for("request");
postman[Symbol.for("initial")]({
  options,
  collection: {
    token: ""
  },
  environment: {
    url: "https://banque.thrundrz.fr/"
  }
});

export default function() {
  postman[Request]({
    name: "Login",
    id: "e45cf059-376f-4e18-8615-e8a0179440ec",
    method: "POST",
    address: "{{url}}api/login",
    headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
    data:
      '{\r\n  "email": "alice@banque.test",\r\n  "password": "Password123!"\r\n}',
    post(response) {
      let res = pm.response.json();

      pm.test("Status code is 200", function() {
        pm.response.to.have.status(200);
      });

      pm.test("Token existe", function() {
        pm.expect(res).to.have.property("token");
        pm.collectionVariables.set("token", res.token);
      });
    }
  });
  sleep (Math.floor(Math.random() * 9 + 2)) // intervale c'est 2 - 10
  postman[Request]({
    name: "Get compte",
    id: "3641a692-bb11-4f21-846c-16bfb2261d3b",
    method: "GET",
    address: "{{url}}api/compte",
    post(response) {
      let res = pm.response.json();

      pm.test("Status code is 200", function() {
        pm.response.to.have.status(200);
      });

      pm.test("Le nummero existe", function() {
        pm.expect(res).to.have.property("numero");
      });

      pm.test("Le solde est positive ", function() {
        pm.expect(res).to.have.property("solde");
        pm.expect(res.solde).to.be.at.least(0);
      });
    },
    auth(config, Var) {
      config.headers.Authorization = `Bearer ${pm[Var]("token")}`;
    }
  });
  sleep (Math.floor(Math.random() * 9 + 2)) // intervale c'est 2 - 10
  postman[Request]({
    name: "Get environnement",
    id: "641578a9-26c9-4b1c-804e-ff6e04c77a09",
    method: "GET",
    address: "{{url}}api/virements",
    post(response) {
      let res = pm.response.json();

      pm.test("Status code is 200", function() {
        pm.response.to.have.status(200);
      });

      pm.test("Liste Data existe", function() {
        pm.expect(res.data).to.not.be.null;
      });
    },
    auth(config, Var) {
      config.headers.Authorization = `Bearer ${pm[Var]("token")}`;
    }
  });
}
