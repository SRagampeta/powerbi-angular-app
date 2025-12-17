import { Injectable } from '@angular/core';

export interface TripReportData {
  tripId: string;
  driverName: string;
  date: string;
  route: string;
  distance: number;
  fuelUsed: number;
  stops: TripStop[];
  expenses: TripExpense[];
  summary: TripSummary;
}

export interface TripStop {
  stopNumber: number;
  location: string;
  arrivalTime: string;
  departureTime: string;
  duration: number;
  purpose: string;
}

export interface TripExpense {
  category: string;
  description: string;
  amount: number;
  receiptId?: string;
}

export interface TripSummary {
  totalDistance: number;
  totalFuel: number;
  totalExpenses: number;
  totalStops: number;
  averageSpeed: number;
  fuelEfficiency: number;
}

@Injectable({
  providedIn: 'root'
})
export class ReportDataService {

  constructor() { }

  /**
   * Get sample trip report data
   */
  getTripReportData(tripId: string): TripReportData {
    return {
      tripId: tripId,
      driverName: 'John Smith',
      date: new Date().toLocaleDateString(),
      route: 'Chicago to Detroit',
      distance: 350.5,
      fuelUsed: 45.2,
      stops: [
        {
          stopNumber: 1,
          location: 'Rest Stop - Mile 120',
          arrivalTime: '10:30 AM',
          departureTime: '10:45 AM',
          duration: 15,
          purpose: 'Rest Break'
        },
        {
          stopNumber: 2,
          location: 'Delivery Point A',
          arrivalTime: '12:30 PM',
          departureTime: '1:15 PM',
          duration: 45,
          purpose: 'Delivery'
        },
        {
          stopNumber: 3,
          location: 'Fuel Station',
          arrivalTime: '3:20 PM',
          departureTime: '3:35 PM',
          duration: 15,
          purpose: 'Refueling'
        }
      ],
      expenses: [
        {
          category: 'Fuel',
          description: 'Gas Station Fill-up',
          amount: 85.50,
          receiptId: 'REC-001'
        },
        {
          category: 'Meals',
          description: 'Lunch',
          amount: 12.99,
          receiptId: 'REC-002'
        },
        {
          category: 'Tolls',
          description: 'Highway Toll',
          amount: 5.75
        }
      ],
      summary: {
        totalDistance: 350.5,
        totalFuel: 45.2,
        totalExpenses: 104.24,
        totalStops: 3,
        averageSpeed: 58.4,
        fuelEfficiency: 7.75
      }
    };
  }

  /**
   * Get dashboard summary data
   */
  getDashboardData() {
    return {
      totalTrips: 145,
      totalDistance: 50750,
      totalFuelUsed: 6520,
      totalExpenses: 15420.75,
      recentTrips: [
        {
          tripId: 'TR-001',
          date: '2024-10-09',
          driver: 'John Smith',
          route: 'Chicago to Detroit',
          distance: 350.5,
          status: 'Completed'
        },
        {
          tripId: 'TR-002',
          date: '2024-10-08',
          driver: 'Sarah Johnson',
          route: 'Detroit to Cleveland',
          distance: 175.2,
          status: 'Completed'
        },
        {
          tripId: 'TR-003',
          date: '2024-10-08',
          driver: 'Mike Wilson',
          route: 'Cleveland to Pittsburgh',
          distance: 134.8,
          status: 'In Progress'
        },
        {
          tripId: 'TR-004',
          date: '2024-10-07',
          driver: 'Lisa Brown',
          route: 'Pittsburgh to Buffalo',
          distance: 219.3,
          status: 'Completed'
        }
      ],
      monthlyStats: [
        { month: 'Jan', trips: 45, distance: 15200, fuel: 1950 },
        { month: 'Feb', trips: 42, distance: 14100, fuel: 1810 },
        { month: 'Mar', trips: 48, distance: 16300, fuel: 2090 },
        { month: 'Apr', trips: 51, distance: 17200, fuel: 2210 },
        { month: 'May', trips: 47, distance: 15900, fuel: 2040 },
        { month: 'Jun', trips: 53, distance: 18100, fuel: 2320 }
      ],
      fuelEfficiencyTrend: [
        { period: 'Week 1', efficiency: 7.8 },
        { period: 'Week 2', efficiency: 8.1 },
        { period: 'Week 3', efficiency: 7.9 },
        { period: 'Week 4', efficiency: 8.3 }
      ]
    };
  }

  /**
   * Get detailed analytics data
   */
  getAnalyticsData() {
    return {
      driverPerformance: [
        { driver: 'John Smith', trips: 23, avgDistance: 285.5, fuelEfficiency: 8.2, rating: 4.8 },
        { driver: 'Sarah Johnson', trips: 19, avgDistance: 312.1, fuelEfficiency: 7.9, rating: 4.6 },
        { driver: 'Mike Wilson', trips: 21, avgDistance: 278.9, fuelEfficiency: 8.1, rating: 4.7 },
        { driver: 'Lisa Brown', trips: 18, avgDistance: 295.3, fuelEfficiency: 8.0, rating: 4.9 }
      ],
      routeAnalysis: [
        { route: 'Chicago-Detroit', frequency: 45, avgDistance: 350, avgTime: 6.2 },
        { route: 'Detroit-Cleveland', frequency: 38, avgDistance: 175, avgTime: 3.1 },
        { route: 'Cleveland-Pittsburgh', frequency: 32, avgDistance: 135, avgTime: 2.8 },
        { route: 'Pittsburgh-Buffalo', frequency: 28, avgDistance: 219, avgTime: 4.1 }
      ],
      costBreakdown: [
        { category: 'Fuel', amount: 8750.50, percentage: 65.2 },
        { category: 'Maintenance', amount: 2100.25, percentage: 15.6 },
        { category: 'Tolls', amount: 1250.75, percentage: 9.3 },
        { category: 'Meals', amount: 890.30, percentage: 6.6 },
        { category: 'Other', amount: 428.95, percentage: 3.3 }
      ]
    };
  }

  /**
   * Convert data to report format for PDF generation
   */
  convertToReportData(type: string, tripId?: string): any {
    switch (type) {
      case 'trip':
        const tripData = this.getTripReportData(tripId || 'TR-001');
        return {
          title: `Trip Report - ${tripData.tripId}`,
          subtitle: `${tripData.route} | ${tripData.date}`,
          data: [
            {
              'Trip ID': tripData.tripId,
              'Driver': tripData.driverName,
              'Date': tripData.date,
              'Route': tripData.route,
              'Distance (mi)': tripData.distance,
              'Fuel Used (gal)': tripData.fuelUsed
            }
          ],
          charts: [
            {
              type: 'table' as const,
              title: 'Trip Stops',
              data: tripData.stops.map(stop => ({
                'Stop #': stop.stopNumber,
                'Location': stop.location,
                'Arrival': stop.arrivalTime,
                'Departure': stop.departureTime,
                'Duration (min)': stop.duration,
                'Purpose': stop.purpose
              }))
            },
            {
              type: 'table' as const,
              title: 'Expenses',
              data: tripData.expenses.map(expense => ({
                'Category': expense.category,
                'Description': expense.description,
                'Amount ($)': expense.amount.toFixed(2),
                'Receipt': expense.receiptId || 'N/A'
              }))
            },
            {
              type: 'bar' as const,
              title: 'Trip Summary',
              data: [
                { label: 'Distance', value: tripData.summary.totalDistance },
                { label: 'Fuel', value: tripData.summary.totalFuel },
                { label: 'Expenses', value: tripData.summary.totalExpenses },
                { label: 'Stops', value: tripData.summary.totalStops }
              ]
            }
          ],
          metadata: {
            generatedOn: new Date(),
            tripId: tripData.tripId,
            generatedBy: 'Power BI Report System'
          }
        };

      case 'dashboard':
        const dashData = this.getDashboardData();
        return {
          title: 'Fleet Dashboard Report',
          subtitle: 'Monthly Performance Summary',
          data: dashData.recentTrips.map(trip => ({
            'Trip ID': trip.tripId,
            'Date': trip.date,
            'Driver': trip.driver,
            'Route': trip.route,
            'Distance (mi)': trip.distance,
            'Status': trip.status
          })),
          charts: [
            {
              type: 'bar' as const,
              title: 'Monthly Statistics',
              data: dashData.monthlyStats.map(stat => ({
                label: stat.month,
                value: stat.trips
              }))
            },
            {
              type: 'table' as const,
              title: 'Fleet Summary',
              data: [
                {
                  'Metric': 'Total Trips',
                  'Value': dashData.totalTrips
                },
                {
                  'Metric': 'Total Distance (mi)',
                  'Value': dashData.totalDistance
                },
                {
                  'Metric': 'Total Fuel Used (gal)',
                  'Value': dashData.totalFuelUsed
                },
                {
                  'Metric': 'Total Expenses ($)',
                  'Value': dashData.totalExpenses.toFixed(2)
                }
              ]
            }
          ],
          metadata: {
            generatedOn: new Date(),
            generatedBy: 'Power BI Report System'
          }
        };

      case 'analytics':
        const analyticsData = this.getAnalyticsData();
        return {
          title: 'Fleet Analytics Report',
          subtitle: 'Performance Analysis & Insights',
          data: analyticsData.driverPerformance.map(driver => ({
            'Driver': driver.driver,
            'Trips': driver.trips,
            'Avg Distance (mi)': driver.avgDistance,
            'Fuel Efficiency (mpg)': driver.fuelEfficiency,
            'Rating': driver.rating
          })),
          charts: [
            {
              type: 'table' as const,
              title: 'Route Analysis',
              data: analyticsData.routeAnalysis.map(route => ({
                'Route': route.route,
                'Frequency': route.frequency,
                'Avg Distance (mi)': route.avgDistance,
                'Avg Time (hrs)': route.avgTime
              }))
            },
            {
              type: 'pie' as const,
              title: 'Cost Breakdown',
              data: analyticsData.costBreakdown.map(cost => ({
                label: cost.category,
                value: cost.amount
              }))
            }
          ],
          metadata: {
            generatedOn: new Date(),
            generatedBy: 'Power BI Report System'
          }
        };

      default:
        return {
          title: 'Generic Report',
          data: [],
          metadata: {
            generatedOn: new Date(),
            generatedBy: 'Power BI Report System'
          }
        };
    }
  }
}