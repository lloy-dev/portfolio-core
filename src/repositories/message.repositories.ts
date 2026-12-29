import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  Timestamp,
  writeBatch,
  type Firestore,
  type QueryConstraint,
} from "firebase/firestore";
import type {
  CreateMessageInput,
  DeleteMessagesInput,
  GetMessagesInput,
  Message,
} from "../entities";

interface MessageRepository {
  createMessage(data: CreateMessageInput): Promise<boolean>;
  getMessages(data?: GetMessagesInput): Promise<Message[]>;
  deleteMessages(data: DeleteMessagesInput): Promise<boolean>;
}

class FirestoreMessageRepository implements MessageRepository {
  private COLLECTION_NAME = "messages";
  private firestore: Firestore;

  constructor(firestore: Firestore) {
    this.firestore = firestore;
  }

  async createMessage(data: CreateMessageInput): Promise<boolean> {
    try {
      await addDoc(collection(this.firestore, this.COLLECTION_NAME), {
        ...data,
        sentAt: Timestamp.now(),
        createdAt: Timestamp.now(),
      });

      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return false;
    }
  }

  async getMessages(data: GetMessagesInput = {}): Promise<Message[]> {
    try {
      const limitCount = data.filters?.limitCount ?? 10;
      const startAfterId = data.filters?.startAfterId;
      const messagesRef = collection(this.firestore, this.COLLECTION_NAME);
      const constraints: QueryConstraint[] = [
        orderBy("sentAt", "desc"),
        limit(limitCount),
      ];

      if (startAfterId) {
        const startAfterDoc = await getDoc(
          doc(this.firestore, this.COLLECTION_NAME, startAfterId),
        );

        if (startAfterDoc.exists()) {
          constraints.splice(1, 0, startAfter(startAfterDoc));
        }
      }

      const messagesQ = query(messagesRef, ...constraints);
      const messagesSS = await getDocs(messagesQ);

      return messagesSS.docs.map((messageDoc) => {
        return {
          id: messageDoc.id,
          ...messageDoc.data(),
        } as Message;
      });
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return [];
    }
  }

  async deleteMessages(data: DeleteMessagesInput): Promise<boolean> {
    try {
      const ids = data.ids.filter((id) => id.length > 0);

      if (!ids.length) return false;

      if (ids.length === 1) {
        await deleteDoc(doc(this.firestore, this.COLLECTION_NAME, ids[0]!));
        return true;
      }

      const batch = writeBatch(this.firestore);

      for (const id of ids) {
        batch.delete(doc(this.firestore, this.COLLECTION_NAME, id));
      }

      await batch.commit();

      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return false;
    }
  }
}

export default FirestoreMessageRepository;
export type { MessageRepository };
