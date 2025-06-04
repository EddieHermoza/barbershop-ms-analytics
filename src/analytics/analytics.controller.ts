import { Controller } from '@nestjs/common'
import { MessagePattern, Payload } from '@nestjs/microservices'

import { AnalyticsService } from './analytics.service'

@Controller()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @MessagePattern('get-top-customers')
  topCustomers(@Payload('limit') limit: number) {
    return this.analyticsService.getTopCustomers(limit)
  }

  @MessagePattern('get-top-barbers')
  topBarbers(@Payload('limit') limit: number) {
    return this.analyticsService.getTopBarbers(limit)
  }

  @MessagePattern('get-top-services')
  topServices(@Payload('limit') limit: number) {
    return this.analyticsService.getTopServices(limit)
  }
}
