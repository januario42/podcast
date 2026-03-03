import * as http from "http";

import {
  getListEpisodes,
  getFilterEpisodes,
  getHealth,
} from "./controllers/podscasts-controller";

import { Routes } from "./routes/routes";
import { HttpMethod } from "./utils/http-methods";
import { StatusCode } from "./utils/status-code";
import { ContentType } from "./utils/content-type";

export const app = async (
  request: http.IncomingMessage,
  response: http.ServerResponse
) => {
  const baseUrl = request.url?.split("?")[0];

  if (request.method === HttpMethod.GET && baseUrl === Routes.LIST) {
    await getListEpisodes(request, response);
    return;
  }

  if (request.method === HttpMethod.GET && baseUrl === Routes.EPISODE) {
    await getFilterEpisodes(request, response);
    return;
  }

  if (request.method === HttpMethod.GET && baseUrl === Routes.HEALTH) {
    await getHealth(request, response);
    return;
  }

  if (
    baseUrl &&
    Object.values(Routes).includes(baseUrl as Routes) &&
    request.method !== HttpMethod.GET
  ) {
    response.writeHead(StatusCode.MethodNotAllowed, {
      "Content-Type": ContentType.JSON,
    });
    response.end(JSON.stringify({ message: "Method not allowed" }));
    return;
  }

  response.writeHead(StatusCode.NotFound, {
    "Content-Type": ContentType.JSON,
  });
  response.end(JSON.stringify({ message: "Route not found" }));
};
