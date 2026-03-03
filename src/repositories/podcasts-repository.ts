import fs from "fs";
import path from "path";

import { PodcastModel } from "../models/podcast-model";

const resolvePodcastsFilePath = (): string => {
  const possiblePaths = [
    path.join(__dirname, "podcasts.json"),
    path.join(__dirname, "../repositories/podcasts.json"),
    path.join(process.cwd(), "src/repositories/podcasts.json"),
    path.join(process.cwd(), "dist/repositories/podcasts.json"),
  ];

  const filePath = possiblePaths.find((currentPath) => fs.existsSync(currentPath));

  if (!filePath) {
    throw new Error("Arquivo podcasts.json nao encontrado");
  }

  return filePath;
};

interface PodcastFilters {
  podcastName?: string;
  category?: string;
  search?: string;
  limit?: number;
  page?: number;
}

export const repositoryPodcast = async (
  filters: PodcastFilters = {}
): Promise<PodcastModel[]> => {
  const language = "utf-8";
  const pathData = resolvePodcastsFilePath();

  const rawData = fs.readFileSync(pathData, language);
  let data: PodcastModel[] = JSON.parse(rawData).map((podcast: Omit<PodcastModel, "cover" | "link">) => ({
    ...podcast,
    cover: `https://i.ytimg.com/vi/${podcast.videoId}/maxresdefault.jpg`,
    link: `https://www.youtube.com/watch?v=${podcast.videoId}`,
  }));

  if (filters.podcastName) {
    const normalizedPodcastName = filters.podcastName.toLowerCase();
    data = data.filter(
      (podcast) => podcast.podcastName.toLowerCase() === normalizedPodcastName
    );
  }

  if (filters.category) {
    const normalizedCategory = filters.category.toLowerCase();
    data = data.filter((podcast) =>
      podcast.categories.some((category) => category.toLowerCase() === normalizedCategory)
    );
  }

  if (filters.search) {
    const normalizedSearch = filters.search.toLowerCase();
    data = data.filter((podcast) =>
      podcast.episode.toLowerCase().includes(normalizedSearch)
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
};
