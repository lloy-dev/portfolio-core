import { beforeEach, describe, expect, it, vi } from "vitest";
import { Timestamp } from "firebase/firestore";
import type { PortfolioRepository } from "../repositories";
import type {
  Experience,
  Portfolio,
  Project,
  ProjectDetail,
  SetPortfolioDetailsInput,
  SetPortfolioExperiencesInput,
  SetPortfolioSkillSetsInput,
  SetPortfolioProjectsInput,
  SetProjectDetailsInput,
  SetProjectInput,
  DeleteProjectInput,
  SkillSet,
} from "../entities";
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
    setPortfolioExperiences: vi.fn(),
    setPortfolioSkillSets: vi.fn(),
    setPortfolioProjects: vi.fn(),
    setProjectDetails: vi.fn(),
    setProject: vi.fn(),
    deleteProject: vi.fn(),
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
              id: "position-1",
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
      const experiencesData: Experience[] = [
        {
          id: "1",
          companyName: "Adventure Inc.",
          startDate: Timestamp.now(),
          positions: [
            {
              id: "position-1",
              title: "Newbie",
              description: "A new adventurer",
              location: "Earth",
              startDate: Timestamp.now(),
            },
          ],
        },
      ];

      const skillSetsData: SkillSet[] = [
        {
          id: "1",
          title: "Skills",
          skills: ["hand-to-hand", "magic", "swordsmanship"],
        },
      ];

      vi.mocked(
        mockPortfolioRepository.getPortfolioExperiences,
      ).mockResolvedValue(experiencesData);
      vi.mocked(mockPortfolioRepository.getPortfolioSkillSets).mockResolvedValue(
        skillSetsData,
      );

      const result = await service.getPortfolioExperienceItems(portfolioId);

      expect(result).toEqual({
        experiences: experiencesData,
        skillSets: skillSetsData,
      });
    });
  });

  describe("getPortfolioSkillSets", () => {
    it("should return portfolio skill sets", async () => {
      const skillSetsData: SkillSet[] = [
        {
          id: "1",
          title: "Skills",
          skills: ["hand-to-hand", "magic", "swordsmanship"],
        },
      ];

      vi.mocked(mockPortfolioRepository.getPortfolioSkillSets).mockResolvedValue(
        skillSetsData,
      );

      const result = await service.getPortfolioSkillSets(portfolioId);

      expect(result).toEqual(skillSetsData);
    });
  });

  describe("getPortfolioProjects", () => {
    it("should return portfolio project items", async () => {
      const projectsData: Project[] = [
        {
          id: "1",
          title: "Project A",
          description: "This is a project.",
          startDate: Timestamp.now(),
        },
      ];

      vi.mocked(mockPortfolioRepository.getPortfolioProjects).mockResolvedValue(
        projectsData,
      );

      const result = await service.getPortfolioProjects(portfolioId);

      expect(result).toEqual(projectsData);
    });
  });

  describe("likeProject", () => {
    it("should return true", async () => {
      vi.mocked(mockPortfolioRepository.likeProject).mockResolvedValue(true);

      const result = await service.likeProject({
        portfolioId,
        projectId: "1",
      });

      expect(result).toEqual(true);
    });
  });

  describe("getProjectDetailsById", () => {
    it("should return project details", async () => {
      const projectDetailsData: ProjectDetail[] = [
        {
          id: "1",
          type: "detail",
          label: "About",
          content: "Something",
          order: 1,
        },
      ];

      const projectData: Project = {
        id: "1",
        title: "Project A",
        description: "This is a project.",
        startDate: Timestamp.now(),
        projectDetails: projectDetailsData,
      };

      vi.mocked(
        mockPortfolioRepository.getProjectDetailsById,
      ).mockResolvedValue(projectData);

      const result = await service.getProjectDetailsById({
        portfolioId,
        projectId: "1",
      });

      expect(result).toEqual(projectData);
    });
  });

  describe("setPortfolioDetails", () => {
    it("should return true", async () => {
      const updateData: SetPortfolioDetailsInput = {
        id: portfolioId,
        name: "Jake",
      };

      vi.mocked(mockPortfolioRepository.setPortfolioDetails).mockResolvedValue(
        true,
      );

      const result = await service.setPortfolioDetails(updateData);

      expect(result).toEqual(true);
    });
  });

  describe("setPortfolioExperiences", () => {
    it("should return true", async () => {
      const input: SetPortfolioExperiencesInput = {
        portfolioId,
        experiences: [],
      };

      vi.mocked(
        mockPortfolioRepository.setPortfolioExperiences,
      ).mockResolvedValue(true);

      const result = await service.setPortfolioExperiences(input);

      expect(mockPortfolioRepository.setPortfolioExperiences).toHaveBeenCalledWith(
        input,
      );
      expect(result).toEqual(true);
    });
  });

  describe("setPortfolioSkillSets", () => {
    it("should return true", async () => {
      const input: SetPortfolioSkillSetsInput = {
        portfolioId,
        skillSets: [],
      };

      vi.mocked(mockPortfolioRepository.setPortfolioSkillSets).mockResolvedValue(
        true,
      );

      const result = await service.setPortfolioSkillSets(input);

      expect(mockPortfolioRepository.setPortfolioSkillSets).toHaveBeenCalledWith(
        input,
      );
      expect(result).toEqual(true);
    });
  });

  describe("setPortfolioProjects", () => {
    it("should return true", async () => {
      const input: SetPortfolioProjectsInput = {
        portfolioId,
        projects: [],
      };

      vi.mocked(mockPortfolioRepository.setPortfolioProjects).mockResolvedValue(
        true,
      );

      const result = await service.setPortfolioProjects(input);

      expect(mockPortfolioRepository.setPortfolioProjects).toHaveBeenCalledWith(
        input,
      );
      expect(result).toEqual(true);
    });
  });

  describe("setProjectDetails", () => {
    it("should return true", async () => {
      const input: SetProjectDetailsInput = {
        portfolioId,
        projectId: "1",
        projectDetails: [],
      };

      vi.mocked(mockPortfolioRepository.setProjectDetails).mockResolvedValue(
        true,
      );

      const result = await service.setProjectDetails(input);

      expect(mockPortfolioRepository.setProjectDetails).toHaveBeenCalledWith(
        input,
      );
      expect(result).toEqual(true);
    });
  });

  describe("setProject", () => {
    it("should return true", async () => {
      const input: SetProjectInput = {
        portfolioId,
        project: {
          id: "1",
          title: "Project A",
          description: "This is a project.",
          startDate: Timestamp.now(),
        },
      };

      vi.mocked(mockPortfolioRepository.setProject).mockResolvedValue(true);

      const result = await service.setProject(input);

      expect(mockPortfolioRepository.setProject).toHaveBeenCalledWith(input);
      expect(result).toEqual(true);
    });
  });

  describe("deleteProject", () => {
    it("should return true", async () => {
      const input: DeleteProjectInput = {
        portfolioId,
        projectId: "1",
      };

      vi.mocked(mockPortfolioRepository.deleteProject).mockResolvedValue(true);

      const result = await service.deleteProject(input);

      expect(mockPortfolioRepository.deleteProject).toHaveBeenCalledWith(input);
      expect(result).toEqual(true);
    });
  });
});
