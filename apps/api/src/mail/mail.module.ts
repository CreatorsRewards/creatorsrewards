import { Module } from '@nestjs/common';
import { EmailIdempotency } from './email-idempotency';
import { EmailSender } from './email-sender';
import { EmailService } from './email.service';
import { MailService } from './mail.service';
import { SmtpProvider } from './providers/smtp.provider';
import { ZeptoMailProvider } from './providers/zeptomail.provider';

@Module({
  providers: [
    EmailIdempotency,
    ZeptoMailProvider,
    SmtpProvider,
    {
      provide: EmailSender,
      useFactory: (
        idempotency: EmailIdempotency,
        zepto: ZeptoMailProvider,
        smtp: SmtpProvider,
      ) => new EmailSender([zepto, smtp], idempotency),
      inject: [EmailIdempotency, ZeptoMailProvider, SmtpProvider],
    },
    EmailService,
    MailService,
  ],
  exports: [EmailService, MailService, EmailSender],
})
export class MailModule {}
