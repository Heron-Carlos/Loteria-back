import { IUserRepository } from '../../../domain/interfaces/IUserRepository.interface';
import { IPartnerSiglaRepository } from '../../../domain/interfaces/IPartnerSiglaRepository.interface';
import { PartnerDto } from '../../types/auth.types';

type PartnerGameType = 'Mega' | 'Quina' | 'Mega15';

export class GetPartnerByUsernameUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly partnerSiglaRepository: IPartnerSiglaRepository
  ) {}

  async execute(username: string, gameType: PartnerGameType): Promise<PartnerDto | null> {
    const user = await this.userRepository.findByUsername(username);

    if (!user) {
      return null;
    }

    const isValidRole = user.role === 'Partner' || user.role === 'Admin';
    if (!isValidRole || !user.partnerId) {
      return null;
    }

    const [megaSiglas, quinaSiglas, mega15Siglas] = await Promise.all([
      this.partnerSiglaRepository.findByPartnerIdAndGameType(user.partnerId, 'Mega'),
      this.partnerSiglaRepository.findByPartnerIdAndGameType(user.partnerId, 'Quina'),
      this.partnerSiglaRepository.findByPartnerIdAndGameType(user.partnerId, 'Mega15'),
    ]);

    const megaSigla = megaSiglas[0]?.sigla ?? '';
    const quinaSigla = quinaSiglas[0]?.sigla ?? '';
    const mega15Sigla = mega15Siglas[0]?.sigla ?? '';

    const requestedSigla =
      gameType === 'Mega' ? megaSigla : gameType === 'Quina' ? quinaSigla : mega15Sigla;

    if (!requestedSigla) {
      return null;
    }

    return {
      id: user.id,
      partnerId: user.partnerId,
      username: user.username,
      megaSigla,
      quinaSigla,
      mega15Sigla,
    };
  }
}
