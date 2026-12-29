import { vi, describe, beforeEach, it, expect } from "vitest";
import {
  addDoc,
  deleteDoc,
  getDoc,
  getDocs,
  Timestamp,
  writeBatch,
  type Firestore,
} from "firebase/firestore";
import { mockDocumentReference, mockQuerySnapshot } from "../tests/mocks";
import type {
  CreateMessageInput,
  DeleteMessagesInput,
  GetMessagesInput,
  Message,
} from "../entities";
import { FirestoreMessageRepository, type MessageRepository } from "./";

vi.mock("firebase/firestore", () => ({
  collection: vi.fn(),
  Timestamp: {
    now: vi.fn(),
  },
  addDoc: vi.fn(),
  query: vi.fn(),
  orderBy: vi.fn(),
  limit: vi.fn(),
  startAfter: vi.fn(),
  getDocs: vi.fn(),
  getDoc: vi.fn(),
  doc: vi.fn(),
  deleteDoc: vi.fn(),
  writeBatch: vi.fn(),
}));

describe("FirestoreMessageRepository", () => {
  let repository: MessageRepository;

  const mockFirestore = {} as Firestore;

  const createMessageData: CreateMessageInput = {
    name: "Finn",
    message: "Hello world!",
  };

  const messagesData: Message[] = [
    {
      id: "1",
      name: "Finn",
      message: "Hello world!",
      sentAt: Timestamp.now(),
      createdAt: Timestamp.now(),
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    repository = new FirestoreMessageRepository(mockFirestore);
  });

  describe("createMessage", () => {
    it("should return true if successful", async () => {
      vi.mocked(addDoc).mockResolvedValue(mockDocumentReference("xyz"));

      const result = await repository.createMessage(createMessageData);

      expect(addDoc).toHaveBeenCalled();
      expect(result).toEqual(true);
    });

    it("should return false if error", async () => {
      vi.mocked(addDoc).mockRejectedValue(new Error("Firebase error"));

      const result = await repository.createMessage(createMessageData);

      expect(result).toEqual(false);
    });
  });

  describe("getMessages", () => {
    it("should return an array of messages", async () => {
      vi.mocked(getDocs).mockResolvedValue(mockQuerySnapshot(messagesData));

      const result = await repository.getMessages({
        filters: { limitCount: 10 },
      });

      expect(getDocs).toHaveBeenCalled();
      expect(result).toEqual(messagesData);
    });

    it("should start after the given message id", async () => {
      vi.mocked(getDoc).mockResolvedValue({
        exists: () => true,
      } as never);
      vi.mocked(getDocs).mockResolvedValue(mockQuerySnapshot(messagesData));

      const input: GetMessagesInput = {
        filters: {
          limitCount: 10,
          startAfterId: "1",
        },
      };

      const result = await repository.getMessages(input);

      expect(getDoc).toHaveBeenCalled();
      expect(result).toEqual(messagesData);
    });

    it("should return an empty array if error", async () => {
      vi.mocked(getDocs).mockRejectedValue(new Error("Firebase error"));

      const result = await repository.getMessages();

      expect(result).toEqual([]);
    });
  });

  describe("deleteMessages", () => {
    it("should delete a single message", async () => {
      vi.mocked(deleteDoc).mockResolvedValue();

      const input: DeleteMessagesInput = { ids: ["1"] };
      const result = await repository.deleteMessages(input);

      expect(deleteDoc).toHaveBeenCalled();
      expect(result).toEqual(true);
    });

    it("should delete messages in a batch", async () => {
      const batch = {
        delete: vi.fn(),
        commit: vi.fn(),
      };

      vi.mocked(writeBatch).mockReturnValue(batch as never);

      const input: DeleteMessagesInput = { ids: ["1", "2"] };
      const result = await repository.deleteMessages(input);

      expect(batch.delete).toHaveBeenCalledTimes(2);
      expect(batch.commit).toHaveBeenCalled();
      expect(result).toEqual(true);
    });

    it("should return false if no ids are provided", async () => {
      const result = await repository.deleteMessages({ ids: [] });

      expect(result).toEqual(false);
    });

    it("should return false if error", async () => {
      vi.mocked(deleteDoc).mockRejectedValue(new Error("Firebase error"));

      const result = await repository.deleteMessages({ ids: ["1"] });

      expect(result).toEqual(false);
    });
  });
});
