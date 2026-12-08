export interface Bet {
  id: string;
  playerName: string;
  gameType: 'Mega' | 'Quina' | 'Mega15';
  selectedNumbers: number[];
  isPaid: boolean;
  partnerId: string;
  deletedAt?: Date | null;
}

