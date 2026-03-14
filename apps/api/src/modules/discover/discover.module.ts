import { Module } from '@nestjs/common';
import { DiscoverController } from './discover.controller';
import { DiscoverService } from './discover.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { CloudinaryAssetsService } from '../../common/services/cloudinary-assets.service';

@Module({
  imports: [PrismaModule],
  controllers: [DiscoverController],
  providers: [DiscoverService, CloudinaryAssetsService],
  exports: [DiscoverService],
})
export class DiscoverModule {}
