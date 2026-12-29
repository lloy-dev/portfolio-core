import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MessageRepository } from "../repositories";
import type {
  CreateMessageInput,
  DeleteMessagesInput,
  GetMessagesInput,
  Message,
} from "../entities";
import { DefaultMessageService, type MessageService } from ".";
import { Timestamp } from "firebase/firestore";

describe("DefaultMessageService", () => {
  let service: MessageService;

  const mockMessageRepository: MessageRepository = {
    createMessage: vi.fn(),
    getMessages: vi.fn(),
    deleteMessages: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new DefaultMessageService(mockMessageRepository);
  });

  describe("createMessage", () => {
    it("should return true if successful", async () => {
      const createMessageData: CreateMessageInput = {
        name: "Finn",
        message: "Hello world!",
      };

      vi.mocked(mockMessageRepository.createMessage).mockResolvedValue(true);

      const result = await service.createMessage(createMessageData);

      expect(result).toEqual(true);
    });
  });

  describe("getMessages", () => {
    it("should return messages from the repository", async () => {
      const input: GetMessagesInput = {
        filters: { limitCount: 10 },
      };
      const messages: Message[] = [
        {
          id: "1",
          name: "Finn",
          message: "Hello world!",
          sentAt: Timestamp.now(),
          createdAt: Timestamp.now(),
        },
      ];

      vi.mocked(mockMessageRepository.getMessages).mockResolvedValue(messages);

      const result = await service.getMessages(input);

      expect(mockMessageRepository.getMessages).toHaveBeenCalledWith(input);
      expect(result).toEqual(messages);
    });
  });

  describe("deleteMessages", () => {
    it("should delete messages through the repository", async () => {
      const input: DeleteMessagesInput = { ids: ["1", "2"] };

      vi.mocked(mockMessageRepository.deleteMessages).mockResolvedValue(true);

      const result = await service.deleteMessages(input);

      expect(mockMessageRepository.deleteMessages).toHaveBeenCalledWith(input);
      expect(result).toEqual(true);
    });
  });
});
