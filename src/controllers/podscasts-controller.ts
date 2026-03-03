import { IncomingMessage, ServerResponse } from "http";

import { serviceListEpisodes } from "../services/list-episodes-service";
import { serviceFilterEpisodes } from "../services/filter-episodes-service";
import { ContentType } from "../utils/content-type";
import { PodcastTransferModel } from "../models/podcast-transfer-model";
import { StatusCode } from "../utils/status-code";

const defaultContent = { "Content-Type": ContentType.JSON };

export const getListEpisodes = async (
  req: IncomingMessage,
  res: ServerResponse
) => {
  const queryParams = new URL(req.url || "", "http://localhost").searchParams;
  const category = queryParams.get("category") || undefined;
  const search = queryParams.get("search") || undefined;
  const limitValue = Number(queryParams.get("limit"));
  const pageValue = Number(queryParams.get("page"));
  const limit = Number.isFinite(limitValue) && limitValue > 0 ? limitValue : undefined;
  const page = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : undefined;
  const content: PodcastTransferModel = await serviceListEpisodes({
    category,
    search,
    limit,
    page,
  });

  res.writeHead(content.statusCode, defaultContent);
  res.write(JSON.stringify(content.body));

  res.end();
};

export const getFilterEpisodes = async (
  req: IncomingMessage,
  res: ServerResponse
) => {
  const content: PodcastTransferModel = await serviceFilterEpisodes(req.url);

  res.writeHead(content.statusCode, defaultContent);
  res.write(JSON.stringify(content.body));

  res.end();
};

export const getHealth = async (req: IncomingMessage, res: ServerResponse) => {
  const content: PodcastTransferModel = {
    statusCode: StatusCode.OK,
    body: {
      status: "ok",
      uptimeInSeconds: Math.floor(process.uptime()),
    },
  };

  res.writeHead(content.statusCode, defaultContent);
  res.write(JSON.stringify(content.body));
  res.end();
};
