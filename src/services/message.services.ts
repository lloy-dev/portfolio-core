import type {
  CreateMessageInput,
  DeleteMessagesInput,
  GetMessagesInput,
  Message,
} from "../entities";
import type { MessageRepository } from "../repositories";

interface MessageService {
  createMessage(data: CreateMessageInput): Promise<boolean>;
  getMessages(data?: GetMessagesInput): Promise<Message[]>;
  deleteMessages(data: DeleteMessagesInput): Promise<boolean>;
}

class DefaultMessageService implements MessageService {
  private messageRepository: MessageRepository;

  constructor(messageRepository: MessageRepository) {
    this.messageRepository = messageRepository;
  }

  createMessage(data: CreateMessageInput): Promise<boolean> {
    return this.messageRepository.createMessage(data);
  }

  getMessages(data?: GetMessagesInput): Promise<Message[]> {
    return this.messageRepository.getMessages(data);
  }

  deleteMessages(data: DeleteMessagesInput): Promise<boolean> {
    return this.messageRepository.deleteMessages(data);
  }
}

export default DefaultMessageService;
export type { MessageService };
