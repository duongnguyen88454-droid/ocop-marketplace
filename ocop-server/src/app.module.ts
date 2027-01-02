import { Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import analyticsDatabaseConfig, {
  ANALYTICS_DB_CONNECTION,
} from './config/analytics-database.config.js';
import cloudinaryConfig from './config/cloudinary.config.js';
import databaseConfig from './config/database.config.js';
import jwtConfig from './config/jwt.config.js';
import mailConfig from './config/mail.config.js';
import paymentConfig from './config/payment.config.js';
import { AnalyticsModule } from './modules/analytics/analytics.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { BatchesModule } from './modules/batches/batches.module.js';
import { CartModule } from './modules/cart/cart.module.js';
import { CertificatesModule } from './modules/certificates/certificates.module.js';
import { CollectionsModule } from './modules/collections/collections.module.js';
import { CooperativesModule } from './modules/cooperatives/cooperatives.module.js';
import { DisputesModule } from './modules/disputes/disputes.module.js';
import { EmailCampaignsModule } from './modules/email-campaigns/email-campaigns.module.js';
import { OrdersModule } from './modules/orders/orders.module.js';
import { PaymentsModule } from './modules/payments/payments.module.js';
import { ProductsModule } from './modules/products/products.module.js';
import { ReviewsModule } from './modules/reviews/reviews.module.js';
import { SearchModule } from './modules/search/search.module.js';
import { SeoModule } from './modules/seo/seo.module.js';
import { StoriesModule } from './modules/stories/stories.module.js';
import { UploadsModule } from './modules/uploads/uploads.module.js';
import { UsersModule } from './modules/users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        databaseConfig,
        analyticsDatabaseConfig,
        jwtConfig,
        mailConfig,
        cloudinaryConfig,
        paymentConfig,
      ],
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      inject: [databaseConfig.KEY],
      useFactory: (dbConfig: ConfigType<typeof databaseConfig>) => dbConfig,
    }),
    TypeOrmModule.forRootAsync({
      name: ANALYTICS_DB_CONNECTION,
      inject: [analyticsDatabaseConfig.KEY],
      useFactory: (
        analyticsConfig: ConfigType<typeof analyticsDatabaseConfig>,
      ) => analyticsConfig,
    }),
    UsersModule,
    AuthModule,
    CooperativesModule,
    ProductsModule,
    BatchesModule,
    CertificatesModule,
    CartModule,
    OrdersModule,
    PaymentsModule,
    DisputesModule,
    ReviewsModule,
    UploadsModule,
    AnalyticsModule,
    SearchModule,
    SeoModule,
    StoriesModule,
    CollectionsModule,
    EmailCampaignsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
