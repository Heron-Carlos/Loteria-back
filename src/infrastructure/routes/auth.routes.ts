import { Router } from 'express';
import type { Router as ExpressRouter } from 'express';
import { AuthController } from '../controllers/AuthController';
import { UserRepository } from '../repositories/UserRepository';
import { PartnerRepository } from '../repositories/PartnerRepository';
import { PartnerSiglaRepository } from '../repositories/PartnerSiglaRepository';
import { AuthenticateUseCase } from '../../application/use-cases/auth/Authenticate.use-case';
import { RegisterUserUseCase } from '../../application/use-cases/auth/RegisterUser.use-case';
import { GetAllPartnersUseCase } from '../../application/use-cases/auth/GetAllPartners.use-case';
import { GetPartnerByUsernameUseCase } from '../../application/use-cases/auth/GetPartnerByUsername.use-case';
import { SeedController } from '../controllers/SeedController';

const router: ExpressRouter = Router();

const userRepository = new UserRepository();
const partnerRepository = new PartnerRepository();
const partnerSiglaRepository = new PartnerSiglaRepository();

const authenticateUseCase = new AuthenticateUseCase(userRepository, partnerSiglaRepository);
const registerUserUseCase = new RegisterUserUseCase(
  userRepository,
  partnerRepository,
  partnerSiglaRepository
);
const getAllPartnersUseCase = new GetAllPartnersUseCase(userRepository, partnerSiglaRepository);
const getPartnerByUsernameUseCase = new GetPartnerByUsernameUseCase(userRepository, partnerSiglaRepository);

const authController = new AuthController(
  authenticateUseCase,
  registerUserUseCase,
  getAllPartnersUseCase,
  getPartnerByUsernameUseCase
);

const seedController = new SeedController();

router.post('/login', authController.login);
router.post('/register', authController.register);
router.get('/partners', authController.getAllPartners);
router.get('/partners/:username', authController.getPartnerByUsername);
router.post('/seed-mega15-siglas', seedController.seedMega15Siglas);

export { router as authRouter };

