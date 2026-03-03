"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};

// src/app.ts
var app_exports = {};
__export(app_exports, {
  app: () => app
});
module.exports = __toCommonJS(app_exports);

// src/repositories/podcasts-repository.ts
var import_fs = __toESM(require("fs"));
var import_path = __toESM(require("path"));
var resolvePodcastsFilePath = () => {
  const possiblePaths = [
    import_path.default.join(__dirname, "podcasts.json"),
    import_path.default.join(__dirname, "../repositories/podcasts.json"),
    import_path.default.join(process.cwd(), "src/repositories/podcasts.json"),
    import_path.default.join(process.cwd(), "dist/repositories/podcasts.json")
  ];
  const filePath = possiblePaths.find((currentPath) => import_fs.default.existsSync(currentPath));
  if (!filePath) {
    throw new Error("Arquivo podcasts.json nao encontrado");
  }
  return filePath;
};
var repositoryPodcast = (..._0) => __async(void 0, [..._0], function* (filters = {}) {
  const language = "utf-8";
  const pathData = resolvePodcastsFilePath();
  const rawData = import_fs.default.readFileSync(pathData, language);
  let data = JSON.parse(rawData).map((podcast) => __spreadProps(__spreadValues({}, podcast), {
    cover: `https://i.ytimg.com/vi/${podcast.videoId}/maxresdefault.jpg`,
    link: `https://www.youtube.com/watch?v=${podcast.videoId}`
  }));
  if (filters.podcastName) {
    const normalizedPodcastName = filters.podcastName.toLowerCase();
    data = data.filter(
      (podcast) => podcast.podcastName.toLowerCase() === normalizedPodcastName
    );
  }
  if (filters.category) {
    const normalizedCategory = filters.category.toLowerCase();
    data = data.filter(
      (podcast) => podcast.categories.some((category) => category.toLowerCase() === normalizedCategory)
    );
  }
  if (filters.search) {
    const normalizedSearch = filters.search.toLowerCase();
    data = data.filter(
      (podcast) => podcast.episode.toLowerCase().includes(normalizedSearch)
    );
  }
  data = data.sort((a, b) => a.episode.localeCompare(b.episode, "pt-BR"));
  const hasPagination = typeof filters.limit === "number" || typeof filters.page === "number";
  if (hasPagination) {
    const limit = filters.limit && filters.limit > 0 ? filters.limit : 10;
    const page = filters.page && filters.page > 0 ? filters.page : 1;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    data = data.slice(startIndex, endIndex);
  }
  return data;
});

// src/services/list-episodes-service.ts
var serviceListEpisodes = (..._0) => __async(void 0, [..._0], function* (query = {}) {
  let responseFormat = {
    statusCode: 0,
    body: []
  };
  const data = yield repositoryPodcast(query);
  responseFormat = {
    statusCode: data.length !== 0 ? 200 /* OK */ : 204 /* NoContent */,
    body: data
  };
  return responseFormat;
});

// src/services/filter-episodes-service.ts
var serviceFilterEpisodes = (url) => __async(void 0, null, function* () {
  let responseFormat = {
    statusCode: 0,
    body: []
  };
  const queryParams = new URL(url || "", "http://localhost").searchParams;
  const podcastName = queryParams.get("podcastName") || queryParams.get("p") || void 0;
  const category = queryParams.get("category") || void 0;
  const search = queryParams.get("search") || void 0;
  const limitValue = Number(queryParams.get("limit"));
  const pageValue = Number(queryParams.get("page"));
  const limit = Number.isFinite(limitValue) && limitValue > 0 ? limitValue : void 0;
  const page = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : void 0;
  const data = yield repositoryPodcast({ podcastName, category, search, limit, page });
  responseFormat = {
    statusCode: data.length !== 0 ? 200 /* OK */ : 204 /* NoContent */,
    body: data
  };
  return responseFormat;
});

// src/controllers/podscasts-controller.ts
var defaultContent = { "Content-Type": "application/json" /* JSON */ };
var getListEpisodes = (req, res) => __async(void 0, null, function* () {
  const queryParams = new URL(req.url || "", "http://localhost").searchParams;
  const category = queryParams.get("category") || void 0;
  const search = queryParams.get("search") || void 0;
  const limitValue = Number(queryParams.get("limit"));
  const pageValue = Number(queryParams.get("page"));
  const limit = Number.isFinite(limitValue) && limitValue > 0 ? limitValue : void 0;
  const page = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : void 0;
  const content = yield serviceListEpisodes({
    category,
    search,
    limit,
    page
  });
  res.writeHead(content.statusCode, defaultContent);
  res.write(JSON.stringify(content.body));
  res.end();
});
var getFilterEpisodes = (req, res) => __async(void 0, null, function* () {
  const content = yield serviceFilterEpisodes(req.url);
  res.writeHead(content.statusCode, defaultContent);
  res.write(JSON.stringify(content.body));
  res.end();
});
var getHealth = (req, res) => __async(void 0, null, function* () {
  const content = {
    statusCode: 200 /* OK */,
    body: {
      status: "ok",
      uptimeInSeconds: Math.floor(process.uptime())
    }
  };
  res.writeHead(content.statusCode, defaultContent);
  res.write(JSON.stringify(content.body));
  res.end();
});

// src/routes/routes.ts
var Routes = /* @__PURE__ */ ((Routes2) => {
  Routes2["LIST"] = "/api/list";
  Routes2["EPISODE"] = "/api/podcasts";
  Routes2["HEALTH"] = "/api/health";
  return Routes2;
})(Routes || {});

// src/app.ts
var app = (request, response) => __async(void 0, null, function* () {
  var _a;
  const baseUrl = (_a = request.url) == null ? void 0 : _a.split("?")[0];
  if (request.method === "GET" /* GET */ && baseUrl === "/api/list" /* LIST */) {
    yield getListEpisodes(request, response);
    return;
  }
  if (request.method === "GET" /* GET */ && baseUrl === "/api/podcasts" /* EPISODE */) {
    yield getFilterEpisodes(request, response);
    return;
  }
  if (request.method === "GET" /* GET */ && baseUrl === "/api/health" /* HEALTH */) {
    yield getHealth(request, response);
    return;
  }
  if (baseUrl && Object.values(Routes).includes(baseUrl) && request.method !== "GET" /* GET */) {
    response.writeHead(405 /* MethodNotAllowed */, {
      "Content-Type": "application/json" /* JSON */
    });
    response.end(JSON.stringify({ message: "Method not allowed" }));
    return;
  }
  response.writeHead(404 /* NotFound */, {
    "Content-Type": "application/json" /* JSON */
  });
  response.end(JSON.stringify({ message: "Route not found" }));
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  app
});
