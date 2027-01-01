import { MailService } from './mail.service';
import { EmailService } from './email.service';
import type { SendEmailInput } from './email.service';

const mockSendEmail = jest
  .fn<Promise<boolean>, [input: SendEmailInput]>()
  .mockResolvedValue(true);

const mockEmailService: Partial<EmailService> & {
  sendEmail: typeof mockSendEmail;
} = {
  sendEmail: mockSendEmail,
};

describe('MailService', () => {
  let service: MailService;

  beforeEach(() => {
    jest.clearAllMocks();
    mockSendEmail.mockResolvedValue(true);
    service = new MailService(mockEmailService as unknown as EmailService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
