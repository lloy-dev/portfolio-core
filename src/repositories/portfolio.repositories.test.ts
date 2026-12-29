import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  doc,
  getDoc,
  getDocs,
  Timestamp,
  writeBatch,
  type Firestore,
} from "firebase/firestore";
import { mockDocumentSnapshot, mockQuerySnapshot } from "../tests/mocks";
import type {
  Experience,
  Portfolio,
  Project,
  ProjectDetail,
  SetPortfolioDetailsInput,
  SetPortfolioExperiencesInput,
  SetPortfolioSkillSetsInput,
  SkillSet,
} from "../entities";
import { FirestorePortfolioRepository, type PortfolioRepository } from ".";

vi.mock("firebase/firestore", () => ({
  doc: vi.fn(),
  collection: vi.fn(),
  Timestamp: {
    now: vi.fn(),
  },
  query: vi.fn(),
  orderBy: vi.fn(),
  increment: vi.fn(),
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  updateDoc: vi.fn(),
  setDoc: vi.fn(),
  writeBatch: vi.fn(),
}));

describe("FirestorePortfolioRepository", () => {
  let repository: PortfolioRepository;

  const mockFirestore = {} as Firestore;

  const portfolioId = "v3";

  beforeEach(() => {
    vi.clearAllMocks();
    repository = new FirestorePortfolioRepository(mockFirestore);
  });

  describe("getPortfolioById", () => {
    const portfolioData: Omit<Portfolio, "id"> = {
      name: "Finn",
      title: "Adventurer",
      description: "Finn the human, an adventurer.",
    };

    it("should return portofolio details", async () => {
      vi.mocked(getDoc).mockResolvedValue(
        mockDocumentSnapshot<Portfolio>({ id: portfolioId, ...portfolioData }),
      );

      const result = await repository.getPortfolioById(portfolioId);

      expect(getDoc).toHaveBeenCalled();
      expect(result).toEqual({
        id: portfolioId,
        ...portfolioData,
      });
    });
  });

  describe("getPortfolioSkillSets", () => {
    it("should return an array of skill set", async () => {
      const skillSetsData: SkillSet[] = [
        {
          id: "1",
          title: "Skills",
          skills: ["hand-to-hand", "magic", "swordsmanship"],
        },
      ];

      vi.mocked(getDocs).mockResolvedValue(mockQuerySnapshot(skillSetsData));

      const result = await repository.getPortfolioSkillSets(portfolioId);

      expect(result).toEqual(skillSetsData);
    });
  });

  describe("getPortfolioExperiences", () => {
    it("should return an array of experiences", async () => {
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

      vi.mocked(getDocs).mockResolvedValue(mockQuerySnapshot(experiencesData));

      const result = await repository.getPortfolioExperiences({ portfolioId });

      expect(result).toEqual(experiencesData);
    });
  });

  describe("getPortfolioProjects", () => {
    it("should return an array of projects", async () => {
      const projectsData: Project[] = [
        {
          id: "1",
          title: "Project A",
          description: "This is a project.",
          startDate: Timestamp.now(),
        },
      ];

      vi.mockObject(getDocs).mockResolvedValue(mockQuerySnapshot(projectsData));

      const result = await repository.getPortfolioExperiences({ portfolioId });

      expect(result).toEqual(projectsData);
    });
  });

  describe("likeProject", () => {
    it("should return true if successful", async () => {
      const result = await repository.likeProject({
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
      };

      vi.mocked(getDoc).mockResolvedValue(mockDocumentSnapshot(projectData));

      vi.mocked(getDocs).mockResolvedValue(
        mockQuerySnapshot(projectDetailsData),
      );

      const result = await repository.getProjectDetailsById({
        portfolioId,
        projectId: "1",
      });

      expect(result).toEqual({
        ...projectData,
        projectDetails: projectDetailsData,
      });
    });
  });

  describe("setPortfolioDetails", () => {
    it("should return true if successful", async () => {
      const updateData: SetPortfolioDetailsInput = {
        id: portfolioId,
        name: "Jake",
      };

      const result = await repository.setPortfolioDetails(updateData);

      expect(result).toEqual(true);
    });
  });

  describe("setPortfolioExperiences", () => {
    it("should save the experience list and assign firebase ids", async () => {
      const batch = {
        set: vi.fn(),
        delete: vi.fn(),
        commit: vi.fn(),
      };
      const removedExperience = { id: "removed", ref: { id: "removed" } };
      let generatedId = 0;

      vi.mocked(writeBatch).mockReturnValue(batch as never);
      vi.mocked(doc).mockImplementation((...args: unknown[]) => {
        const pathId = args.at(-1);
        if (typeof pathId === "string") return { id: pathId } as never;

        generatedId += 1;
        return { id: `generated-${generatedId}` } as never;
      });
      vi.mocked(getDocs).mockResolvedValue({
        docs: [{ id: "kept", ref: { id: "kept" } }, removedExperience],
      } as never);

      const startDate = Timestamp.now();
      const input: SetPortfolioExperiencesInput = {
        portfolioId,
        experiences: [
          {
            id: "kept",
            companyName: "Adventure Inc.",
            startDate,
            positions: [
              {
                id: "",
                title: "Newbie",
                description: "A new adventurer",
                location: "Earth",
                startDate,
              },
            ],
          },
          {
            id: "",
            companyName: "New Co",
            startDate,
            positions: [],
          },
        ],
      };

      const result = await repository.setPortfolioExperiences(input);

      expect(result).toEqual(true);
      expect(batch.set).toHaveBeenCalledWith(
        { id: "kept" },
        expect.objectContaining({
          companyName: "Adventure Inc.",
          positions: [
            expect.objectContaining({
              id: "generated-1",
              title: "Newbie",
            }),
          ],
        }),
      );
      expect(batch.set).toHaveBeenCalledWith(
        { id: "generated-2" },
        expect.objectContaining({
          companyName: "New Co",
          positions: [],
        }),
      );
      expect(batch.delete).toHaveBeenCalledWith(removedExperience.ref);
      expect(batch.commit).toHaveBeenCalled();
    });
  });

  describe("setPortfolioSkillSets", () => {
    it("should save the skill set list and assign firebase ids", async () => {
      const batch = {
        set: vi.fn(),
        delete: vi.fn(),
        commit: vi.fn(),
      };
      const removedSkillSet = { id: "removed", ref: { id: "removed" } };
      let generatedId = 0;

      vi.mocked(writeBatch).mockReturnValue(batch as never);
      vi.mocked(doc).mockImplementation((...args: unknown[]) => {
        const pathId = args.at(-1);
        if (typeof pathId === "string") return { id: pathId } as never;

        generatedId += 1;
        return { id: `generated-${generatedId}` } as never;
      });
      vi.mocked(getDocs).mockResolvedValue({
        docs: [{ id: "kept", ref: { id: "kept" } }, removedSkillSet],
      } as never);

      const input: SetPortfolioSkillSetsInput = {
        portfolioId,
        skillSets: [
          {
            id: "kept",
            title: "Skills",
            skills: ["magic"],
          },
          {
            id: "",
            title: "Tools",
            skills: ["sword"],
          },
        ],
      };

      const result = await repository.setPortfolioSkillSets(input);

      expect(result).toEqual(true);
      expect(batch.set).toHaveBeenCalledWith(
        { id: "kept" },
        {
          title: "Skills",
          skills: ["magic"],
          order: 0,
        },
      );
      expect(batch.set).toHaveBeenCalledWith(
        { id: "generated-1" },
        {
          title: "Tools",
          skills: ["sword"],
          order: 1,
        },
      );
      expect(batch.delete).toHaveBeenCalledWith(removedSkillSet.ref);
      expect(batch.commit).toHaveBeenCalled();
    });
  });
});
