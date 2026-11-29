export interface MessagePerson {
  id: number;
  nomComplet: string;
  username: string;
}

export interface Message {
  id: number;
  companyId: number;
  senderId: number;
  recipientId: number;
  sujet: string;
  contenu: string;
  luAt: string | null;
  createdAt: string;
  sender: MessagePerson;
  recipient: MessagePerson;
}

export interface SendMessageInput {
  recipientId: number;
  sujet: string;
  contenu: string;
}
