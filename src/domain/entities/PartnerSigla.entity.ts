export interface PartnerSigla {
  id: string;
  partnerId: string;
  gameType: 'Mega' | 'Quina' | 'Mega15';
  sigla: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

