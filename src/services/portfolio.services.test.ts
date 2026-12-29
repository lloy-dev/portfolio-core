import { beforeEach, describe, expect, it, vi } from "vitest";
import { Timestamp } from "firebase/firestore";
import type { PortfolioRepository } from "../repositories";
import type { Experience, Portfolio, Project } from "../entities";
import { DefaultPortfolioService, type PortfolioService } from ".";

describe("DefaultPortfolioService", () => {
  let service: PortfolioService;

  const portfolioId = "v3";

  const mockPortfolioRepository: PortfolioRepository = {
    getPortfolioById: vi.fn(),
    getFirstPortfolio: vi.fn(),
    getPortfolioSkillSets: vi.fn(),
    getPortfolioExperiences: vi.fn(),
    getPortfolioProjects: vi.fn(),
    likeProject: vi.fn(),
    getProjectDetailsById: vi.fn(),
    setPortfolioDetails: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new DefaultPortfolioService(mockPortfolioRepository);
  });

  describe("getPortfolioDetails", () => {
    it("should return portfolio details", async () => {
      const portfolioData: Portfolio = {
        id: portfolioId,
        name: "Finn",
        title: "Adventurer",
        description: "Finn the human, an adventurer.",
      };

      vi.mocked(mockPortfolioRepository.getPortfolioById).mockResolvedValue(
        portfolioData,
      );

      const result = await service.getPortfolioDetails();

      expect(result).toEqual(portfolioData);
    });
  });

  describe("getPortfolioFeaturedItems", () => {
    it("should return portfolio featured items", async () => {
      const experienceData: Experience[] = [
        {
          id: "1",
          companyName: "Adventure Inc.",
          startDate: Timestamp.now(),
          positions: [
            {
              title: "Newbie",
              description: "A new adventurer",
              location: "Earth",
              startDate: Timestamp.now(),
            },
          ],
        },
      ];

      const projectsData: Project[] = [
        {
          id: "1",
          title: "Project A",
          description: "This is a project.",
          startDate: Timestamp.now(),
        },
      ];

      vi.mocked(
        mockPortfolioRepository.getPortfolioExperiences,
      ).mockResolvedValue(experienceData);
      vi.mocked(mockPortfolioRepository.getPortfolioProjects).mockResolvedValue(
        projectsData,
      );

      const result = await service.getPortfolioFeaturedItems(portfolioId);

      expect(result).toEqual({
        experience: experienceData[0],
        projects: projectsData,
      });
    });
  });

  describe("getPortfolioExperienceItems", () => {
    it("should return portfolio experience items", async () => {
      // TODO
    });
  });

  describe("getPortfolioProjects", () => {
    it("should return portfolio project items", async () => {
      // TODO
    });
  });

  describe("likeProject", () => {
    it("should return true", async () => {
      // TODO
    });
  });

  describe("getProjectDetailsById", () => {
    it("should return project details", async () => {
      // TODO
    });
  });

  describe("setPortfolioDetails", () => {
    it("should return true", async () => {
      // TODO
    });
  });
});
