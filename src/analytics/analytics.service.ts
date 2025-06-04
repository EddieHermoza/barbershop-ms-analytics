import { Inject, Injectable } from '@nestjs/common'
import { ClientProxy, RpcException } from '@nestjs/microservices'
import { catchError, firstValueFrom } from 'rxjs'
import { Services } from 'src/config/services'

type TopCustomers = {
  customerId: number
  _count: {
    customerId: number
  }
}[]

type TopServices = {
  serviceId: string
  _count: {
    serviceId: number
  }
}[]

type TopBarbers = {
  barberId: string
  _count: {
    barberId: number
  }
}[]
@Injectable()
export class AnalyticsService {
  constructor(
    @Inject(Services.APPOINTMENTS_MS)
    private readonly appointments: ClientProxy,
    @Inject(Services.USERS_MS) private readonly users: ClientProxy,
    @Inject(Services.SERVICES_MS) private readonly services: ClientProxy,
  ) {}
  async getTopCustomers(limit: number) {
    const customers: TopCustomers = await firstValueFrom(
      this.appointments.send('get-top-customers', limit).pipe(
        catchError((e) => {
          throw new RpcException(e)
        }),
      ),
    )

    const ids = customers.map((c) => c.customerId)
    console.warn(ids)
    const data = await firstValueFrom(
      this.users.send('get-customers-by-ids', { ids }).pipe(
        catchError((e) => {
          throw new RpcException(e)
        }),
      ),
    )

    const merged = customers.map((c) => {
      const customer = data.find((d) => d.id === c.customerId)
      return {
        ...customer,
        totalAppointments: c._count.customerId,
      }
    })

    return merged
  }

  async getTopServices(limit: number) {
    const services: TopServices = await firstValueFrom(
      this.appointments.send('get-top-services', limit).pipe(
        catchError((e) => {
          throw new RpcException(e)
        }),
      ),
    )

    const ids = services.map((s) => s.serviceId)

    const data = await firstValueFrom(
      this.services.send('get-services-by-ids', { ids }).pipe(
        catchError((e) => {
          throw new RpcException(e)
        }),
      ),
    )

    const merged = services.map((s) => {
      const service = data.find((d) => d.id === s.serviceId)
      return {
        ...service,
        totalAppointments: s._count.serviceId,
      }
    })

    return merged
  }

  async getTopBarbers(limit: number) {
    const barbers: TopBarbers = await firstValueFrom(
      this.appointments.send('get-top-barbers', limit).pipe(
        catchError((e) => {
          throw new RpcException(e)
        }),
      ),
    )

    const ids = barbers.map((b) => b.barberId)

    const data = await firstValueFrom(
      this.users.send('get-barbers-by-ids', { ids }).pipe(
        catchError((e) => {
          throw new RpcException(e)
        }),
      ),
    )

    const merged = barbers.map((b) => {
      const barber = data.find((d) => d.id === b.barberId)
      return {
        ...barber,
        totalAppointments: b._count.barberId,
      }
    })

    return merged
  }
}
