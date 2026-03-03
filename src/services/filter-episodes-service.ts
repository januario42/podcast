import { PodcastTransferModel } from "../models/podcast-transfer-model";
import { repositoryPodcast } from "../repositories/podcasts-repository";
import { StatusCode } from "../utils/status-code";

export const serviceFilterEpisodes = async (
  url: string | undefined
): Promise<PodcastTransferModel> => {
  //define a interface de retorno
  let responseFormat: PodcastTransferModel = {
    statusCode: 0,
    body: [],
  };

  const queryParams = new URL(url || "", "http://localhost").searchParams;
  const podcastName = queryParams.get("podcastName") || queryParams.get("p") || undefined;
  const category = queryParams.get("category") || undefined;
  const search = queryParams.get("search") || undefined;
  const limitValue = Number(queryParams.get("limit"));
  const pageValue = Number(queryParams.get("page"));
  const limit = Number.isFinite(limitValue) && limitValue > 0 ? limitValue : undefined;
  const page = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : undefined;

  //buscando os dados
  const data = await repositoryPodcast({ podcastName, category, search, limit, page });

  responseFormat = {
    statusCode: data.length !== 0 ? StatusCode.OK : StatusCode.NoContent,
    body: data,
  };

  return responseFormat;
};
