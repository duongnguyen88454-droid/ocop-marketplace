import { Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import cloudinaryConfig from './config/cloudinary.config.js';
import databaseConfig from './config/database.config.js';
import jwtConfig from './config/jwt.config.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { BatchesModule } from './modules/batches/batches.module.js';
import { CartModule } from './modules/cart/cart.module.js';
import { CertificatesModule } from './modules/certificates/certificates.module.js';
import { CooperativesModule } from './modules/cooperatives/cooperatives.module.js';
import { OrdersModule } from './modules/orders/orders.module.js';
import { ProductsModule } from './modules/products/products.module.js';
import { UploadsModule } from './modules/uploads/uploads.module.js';
import { UsersModule } from './modules/users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, jwtConfig, cloudinaryConfig],
    }),
    TypeOrmModule.forRootAsync({
      inject: [databaseConfig.KEY],
      useFactory: (dbConfig: ConfigType<typeof databaseConfig>) => dbConfig,
    }),
    UsersModule,
    AuthModule,
    CooperativesModule,
    ProductsModule,
    BatchesModule,
    CertificatesModule,
    CartModule,
    OrdersModule,
    UploadsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
