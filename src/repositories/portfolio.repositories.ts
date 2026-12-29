import {
  collection,
  query,
  limit,
  getDocs,
  type Firestore,
  orderBy,
  where,
  doc,
  updateDoc,
  increment,
  getDoc,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import {
  type Experience,
  type Project,
  type SkillSet,
  type Portfolio,
  type GetPortfolioExperienceItemsInput,
  type GetPortfolioProjectsInput,
  type LikeProjectInput,
  type GetProjectDetailsByIdInput,
  type ProjectDetail,
  type SetPortfolioDetailsInput,
  type SetPortfolioExperiencesInput,
  type SetPortfolioSkillSetsInput,
  type SetPortfolioProjectsInput,
  type SetProjectDetailsInput,
  type SetProjectInput,
  type DeleteProjectInput,
  type ProjectGallery,
  type ProjectIframe,
} from "../entities";

interface PortfolioRepository {
  getFirstPortfolio(): Promise<Portfolio | undefined>;
  getPortfolioById(id: string): Promise<Portfolio | undefined>;
  getPortfolioSkillSets(portfolioId: string): Promise<SkillSet[]>;
  getPortfolioExperiences(
    data: GetPortfolioExperienceItemsInput,
  ): Promise<Experience[]>;
  getPortfolioProjects(data: GetPortfolioProjectsInput): Promise<Project[]>;
  likeProject(data: LikeProjectInput): Promise<boolean>;
  getProjectDetailsById(
    data: GetProjectDetailsByIdInput,
  ): Promise<Project | undefined>;
  setPortfolioDetails(data: SetPortfolioDetailsInput): Promise<boolean>;
  setPortfolioExperiences(data: SetPortfolioExperiencesInput): Promise<boolean>;
  setPortfolioSkillSets(data: SetPortfolioSkillSetsInput): Promise<boolean>;
  setPortfolioProjects(data: SetPortfolioProjectsInput): Promise<boolean>;
  setProjectDetails(data: SetProjectDetailsInput): Promise<boolean>;
  setProject(data: SetProjectInput): Promise<boolean>;
  deleteProject(data: DeleteProjectInput): Promise<boolean>;
}

class FirestorePortfolioRepository implements PortfolioRepository {
  private COLLECTION_NAME = "portfolios";
  private SUB_COLLECTION_SKILL_SETS = "skillSets";
  private SUB_COLLECTION_EXPERIENCES = "experiences";
  private SUB_COLLECTION_PROJECTS = "projects";
  private SUB_COLLECTION_DETAILS = "details";
  private firestore: Firestore;

  constructor(firestore: Firestore) {
    this.firestore = firestore;
  }

  async getFirstPortfolio(): Promise<Portfolio | undefined> {
    const portfoliosRef = collection(this.firestore, this.COLLECTION_NAME);
    const portfoliosQ = query(portfoliosRef, limit(1));
    const portfoliosSS = await getDocs(portfoliosQ);

    if (!portfoliosSS.empty) {
      const portfolioDoc = portfoliosSS.docs[0]!;

      return {
        id: portfolioDoc.id,
        ...portfolioDoc.data(),
      } as Portfolio;
    }
  }

  async getPortfolioById(id: string): Promise<Portfolio | undefined> {
    try {
      const portfolioRef = doc(this.firestore, this.COLLECTION_NAME, id);
      const portfolioDoc = await getDoc(portfolioRef);

      return {
        id: portfolioDoc.id,
        ...portfolioDoc.data(),
      } as Portfolio;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return undefined;
    }
  }

  async getPortfolioSkillSets(portfolioId: string): Promise<SkillSet[]> {
    try {
      const skillSetsRef = collection(
        this.firestore,
        this.COLLECTION_NAME,
        portfolioId,
        this.SUB_COLLECTION_SKILL_SETS,
      );
      const skillSetsQ = query(skillSetsRef, orderBy("order", "asc"));
      const skillSetsSS = await getDocs(skillSetsQ);

      const skillSets: SkillSet[] = skillSetsSS.docs.map((skillSetDoc) => {
        return {
          id: skillSetDoc.id,
          ...skillSetDoc.data(),
        } as SkillSet;
      });

      return skillSets;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return [];
    }
  }

  async getPortfolioExperiences(
    data: GetPortfolioExperienceItemsInput,
  ): Promise<Experience[]> {
    try {
      const { portfolioId, filters } = data;
      const experiencesRef = collection(
        this.firestore,
        this.COLLECTION_NAME,
        portfolioId,
        this.SUB_COLLECTION_EXPERIENCES,
      );

      const experienceConstraints = [];
      if (filters?.limitCount)
        experienceConstraints.push(limit(filters.limitCount));

      const experiencesQ = query(
        experiencesRef,
        orderBy("startDate", "desc"),
        ...experienceConstraints,
      );
      const experiencesSS = await getDocs(experiencesQ);

      const experiences: Experience[] = experiencesSS.docs.map(
        (experienceDoc) => {
          return {
            id: experienceDoc.id,
            ...experienceDoc.data(),
          } as Experience;
        },
      );

      return experiences;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return [];
    }
  }

  async getPortfolioProjects(
    data: GetPortfolioProjectsInput,
  ): Promise<Project[]> {
    try {
      const { portfolioId, filters } = data;
      const projectsRef = collection(
        this.firestore,
        this.COLLECTION_NAME,
        portfolioId,
        this.SUB_COLLECTION_PROJECTS,
      );

      const projectConstraints = [];
      if (filters?.isFeatured)
        projectConstraints.push(where("isFeatured", "==", filters.isFeatured));
      if (filters?.orderBy)
        projectConstraints.push(
          orderBy(filters.orderBy, filters.orderByDirection),
        );

      const projectsQ = query(projectsRef, ...projectConstraints);
      const projectsSS = await getDocs(projectsQ);

      const projects: Project[] = projectsSS.docs.map((projectDoc) => {
        return {
          id: projectDoc.id,
          ...projectDoc.data(),
        } as Project;
      });

      return projects;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return [];
    }
  }

  async likeProject(data: LikeProjectInput): Promise<boolean> {
    try {
      const { portfolioId, projectId } = data;
      const projectDocRef = doc(
        this.firestore,
        this.COLLECTION_NAME,
        portfolioId,
        this.SUB_COLLECTION_PROJECTS,
        projectId,
      );
      await updateDoc(projectDocRef, {
        likes: increment(1),
      });
      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return false;
    }
  }

  async getProjectDetailsById(
    data: GetProjectDetailsByIdInput,
  ): Promise<Project | undefined> {
    try {
      const { portfolioId, projectId } = data;

      const projectDocRef = doc(
        this.firestore,
        this.COLLECTION_NAME,
        portfolioId,
        this.SUB_COLLECTION_PROJECTS,
        projectId,
      );
      const projectDoc = await getDoc(projectDocRef);

      const projectDetailsRef = collection(
        this.firestore,
        this.COLLECTION_NAME,
        portfolioId,
        this.SUB_COLLECTION_PROJECTS,
        projectId,
        this.SUB_COLLECTION_DETAILS,
      );
      const projectDetailsQ = query(projectDetailsRef, orderBy("order", "asc"));
      const projectDetailsSS = await getDocs(projectDetailsQ);

      const projectDetails: (ProjectDetail | ProjectGallery | ProjectIframe)[] =
        projectDetailsSS.docs.map((projectDetailDoc) => {
          return {
            id: projectDetailDoc.id,
            ...projectDetailDoc.data(),
          } as ProjectDetail | ProjectGallery | ProjectIframe;
        });

      return {
        id: projectDoc.id,
        ...projectDoc.data(),
        projectDetails,
      } as Project;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return undefined;
    }
  }

  async setPortfolioDetails(data: SetPortfolioDetailsInput): Promise<boolean> {
    try {
      const { id, ...restOfData } = data;
      const portfolioRef = doc(this.firestore, this.COLLECTION_NAME, id);

      await setDoc(portfolioRef, { ...restOfData });

      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return false;
    }
  }

  async setPortfolioExperiences(
    data: SetPortfolioExperiencesInput,
  ): Promise<boolean> {
    try {
      const { portfolioId, experiences } = data;
      const experiencesRef = collection(
        this.firestore,
        this.COLLECTION_NAME,
        portfolioId,
        this.SUB_COLLECTION_EXPERIENCES,
      );
      const existingExperiences = await getDocs(experiencesRef);
      const savedIds = new Set<string>();
      const batch = writeBatch(this.firestore);

      for (const experience of experiences) {
        const experienceId = experience.id || doc(experiencesRef).id;
        savedIds.add(experienceId);

        const positions = experience.positions.map((position) => ({
          ...position,
          id: position.id || doc(experiencesRef).id,
        }));
        const { id: _experienceId, positions: _positions, ...experienceData } =
          experience;

        batch.set(doc(experiencesRef, experienceId), {
          ...experienceData,
          positions,
        });
      }

      for (const existingExperience of existingExperiences.docs) {
        if (!savedIds.has(existingExperience.id)) {
          batch.delete(existingExperience.ref);
        }
      }

      await batch.commit();

      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return false;
    }
  }

  async setPortfolioSkillSets(
    data: SetPortfolioSkillSetsInput,
  ): Promise<boolean> {
    try {
      const { portfolioId, skillSets } = data;
      const skillSetsRef = collection(
        this.firestore,
        this.COLLECTION_NAME,
        portfolioId,
        this.SUB_COLLECTION_SKILL_SETS,
      );
      const existingSkillSets = await getDocs(skillSetsRef);
      const savedIds = new Set<string>();
      const batch = writeBatch(this.firestore);

      skillSets.forEach((skillSet, index) => {
        const skillSetId = skillSet.id || doc(skillSetsRef).id;
        savedIds.add(skillSetId);

        batch.set(doc(skillSetsRef, skillSetId), {
          title: skillSet.title,
          skills: skillSet.skills,
          order: index,
        });
      });

      for (const existingSkillSet of existingSkillSets.docs) {
        if (!savedIds.has(existingSkillSet.id)) {
          batch.delete(existingSkillSet.ref);
        }
      }

      await batch.commit();

      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return false;
    }
  }

  async setPortfolioProjects(
    data: SetPortfolioProjectsInput,
  ): Promise<boolean> {
    try {
      const { portfolioId, projects } = data;
      const projectsRef = collection(
        this.firestore,
        this.COLLECTION_NAME,
        portfolioId,
        this.SUB_COLLECTION_PROJECTS,
      );
      const existingProjects = await getDocs(projectsRef);
      const existingById = new Map(
        existingProjects.docs.map((projectDoc) => [projectDoc.id, projectDoc]),
      );
      const savedIds = new Set<string>();
      const batch = writeBatch(this.firestore);

      for (const project of projects) {
        const projectId = project.id || doc(projectsRef).id;
        savedIds.add(projectId);

        const existingLikes = existingById.get(projectId)?.data()?.likes;

        batch.set(doc(projectsRef, projectId), {
          title: project.title,
          description: project.description,
          coverImg: project.coverImg ?? "",
          tags: project.tags ?? [],
          likes: project.likes ?? existingLikes ?? 0,
          links: project.links ?? [],
          isFeatured: Boolean(project.isFeatured),
          startDate: project.startDate,
        });
      }

      for (const existingProject of existingProjects.docs) {
        if (!savedIds.has(existingProject.id)) {
          const detailsRef = collection(
            this.firestore,
            this.COLLECTION_NAME,
            portfolioId,
            this.SUB_COLLECTION_PROJECTS,
            existingProject.id,
            this.SUB_COLLECTION_DETAILS,
          );
          const existingDetails = await getDocs(detailsRef);

          for (const detailDoc of existingDetails.docs) {
            batch.delete(detailDoc.ref);
          }

          batch.delete(existingProject.ref);
        }
      }

      await batch.commit();

      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return false;
    }
  }

  async setProjectDetails(data: SetProjectDetailsInput): Promise<boolean> {
    try {
      const { portfolioId, projectId, projectDetails } = data;
      const detailsRef = collection(
        this.firestore,
        this.COLLECTION_NAME,
        portfolioId,
        this.SUB_COLLECTION_PROJECTS,
        projectId,
        this.SUB_COLLECTION_DETAILS,
      );
      const existingDetails = await getDocs(detailsRef);
      const savedIds = new Set<string>();
      const batch = writeBatch(this.firestore);

      projectDetails.forEach((detail, index) => {
        const detailId = detail.id || doc(detailsRef).id;
        savedIds.add(detailId);

        const { id: _detailId, ...detailData } = detail;

        batch.set(doc(detailsRef, detailId), {
          ...detailData,
          order: index,
        });
      });

      for (const existingDetail of existingDetails.docs) {
        if (!savedIds.has(existingDetail.id)) {
          batch.delete(existingDetail.ref);
        }
      }

      await batch.commit();

      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return false;
    }
  }

  async setProject(data: SetProjectInput): Promise<boolean> {
    try {
      const { portfolioId, project } = data;
      const projectsRef = collection(
        this.firestore,
        this.COLLECTION_NAME,
        portfolioId,
        this.SUB_COLLECTION_PROJECTS,
      );
      const projectId = project.id || doc(projectsRef).id;
      const projectRef = doc(projectsRef, projectId);
      const existingProject = await getDoc(projectRef);
      const existingLikes = existingProject.data()?.likes;
      const detailsRef = collection(
        this.firestore,
        this.COLLECTION_NAME,
        portfolioId,
        this.SUB_COLLECTION_PROJECTS,
        projectId,
        this.SUB_COLLECTION_DETAILS,
      );
      const existingDetails = await getDocs(detailsRef);
      const savedDetailIds = new Set<string>();
      const batch = writeBatch(this.firestore);

      batch.set(projectRef, {
        title: project.title,
        description: project.description,
        coverImg: project.coverImg ?? "",
        tags: project.tags ?? [],
        likes: project.likes ?? existingLikes ?? 0,
        links: project.links ?? [],
        isFeatured: Boolean(project.isFeatured),
        startDate: project.startDate,
      });

      (project.projectDetails ?? []).forEach((detail, index) => {
        const detailId = detail.id || doc(detailsRef).id;
        savedDetailIds.add(detailId);

        const { id: _detailId, ...detailData } = detail;

        batch.set(doc(detailsRef, detailId), {
          ...detailData,
          order: index,
        });
      });

      for (const existingDetail of existingDetails.docs) {
        if (!savedDetailIds.has(existingDetail.id)) {
          batch.delete(existingDetail.ref);
        }
      }

      await batch.commit();

      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return false;
    }
  }

  async deleteProject(data: DeleteProjectInput): Promise<boolean> {
    try {
      const { portfolioId, projectId } = data;
      const detailsRef = collection(
        this.firestore,
        this.COLLECTION_NAME,
        portfolioId,
        this.SUB_COLLECTION_PROJECTS,
        projectId,
        this.SUB_COLLECTION_DETAILS,
      );
      const existingDetails = await getDocs(detailsRef);
      const batch = writeBatch(this.firestore);

      for (const detailDoc of existingDetails.docs) {
        batch.delete(detailDoc.ref);
      }

      batch.delete(
        doc(
          this.firestore,
          this.COLLECTION_NAME,
          portfolioId,
          this.SUB_COLLECTION_PROJECTS,
          projectId,
        ),
      );

      await batch.commit();

      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return false;
    }
  }
}

export default FirestorePortfolioRepository;
export type { PortfolioRepository };
