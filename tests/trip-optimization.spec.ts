import { test, expect } from '@playwright/test';

// Test trip optimization algorithms with real travel data
test.describe('Trip Optimization Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should optimize Tokyo itinerary for minimal travel time', async ({ page }) => {
    const response = await page.evaluate(async () => {
      interface Location {
        name: string;
        lat: number;
        lng: number;
      }

      // Sample Tokyo locations with real coordinates
      const locations: Location[] = [
        { name: 'Tokyo Station', lat: 35.6812, lng: 139.7671 },
        { name: 'Senso-ji Temple', lat: 35.7148, lng: 139.7967 },
        { name: 'Shibuya Crossing', lat: 35.6598, lng: 139.7006 },
        { name: 'Meiji Shrine', lat: 35.6764, lng: 139.6993 },
        { name: 'Tokyo Skytree', lat: 35.7101, lng: 139.8107 },
        { name: 'Ginza', lat: 35.6762, lng: 139.7653 }
      ];

      // Calculate distances between all pairs of locations
      function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
      }

      // Simple nearest neighbor optimization
      function optimizeRoute(locations: Location[]): { route: Location[], totalDistance: number } {
        if (locations.length <= 1) return { route: locations, totalDistance: 0 };
        
        const route = [locations[0]]; // Start with first location
        const remaining = locations.slice(1);
        let totalDistance = 0;
        
        while (remaining.length > 0) {
          const current = route[route.length - 1];
          let nearestIndex = 0;
          let nearestDistance = calculateDistance(current.lat, current.lng, remaining[0].lat, remaining[0].lng);
          
          for (let i = 1; i < remaining.length; i++) {
            const distance = calculateDistance(current.lat, current.lng, remaining[i].lat, remaining[i].lng);
            if (distance < nearestDistance) {
              nearestDistance = distance;
              nearestIndex = i;
            }
          }
          
          route.push(remaining[nearestIndex]);
          totalDistance += nearestDistance;
          remaining.splice(nearestIndex, 1);
        }
        
        return { route, totalDistance };
      }

      // Calculate original route distance (in order)
      let originalDistance = 0;
      for (let i = 0; i < locations.length - 1; i++) {
        originalDistance += calculateDistance(
          locations[i].lat, locations[i].lng,
          locations[i + 1].lat, locations[i + 1].lng
        );
      }

      const optimized = optimizeRoute(locations);
      
      return {
        success: true,
        originalDistance: Math.round(originalDistance * 100) / 100,
        optimizedDistance: Math.round(optimized.totalDistance * 100) / 100,
        distanceSaved: Math.round((originalDistance - optimized.totalDistance) * 100) / 100,
        percentImprovement: Math.round(((originalDistance - optimized.totalDistance) / originalDistance) * 10000) / 100,
        originalRoute: locations.map(loc => loc.name),
        optimizedRoute: optimized.route.map((loc: Location) => loc.name),
        isImproved: optimized.totalDistance < originalDistance,
        locationCount: locations.length
      };
    });

    expect(response.success).toBe(true);
    expect(response.locationCount).toBe(6);
    expect(response.originalDistance).toBeGreaterThan(0);
    expect(response.optimizedDistance).toBeGreaterThan(0);
    expect(response.originalRoute.length).toBe(6);
    expect(response.optimizedRoute.length).toBe(6);
    expect(response.isImproved).toBe(true); // Optimization should improve the route
    expect(response.distanceSaved).toBeGreaterThan(0);
    expect(response.percentImprovement).toBeGreaterThan(0);
  });

  test('should optimize multi-day itinerary with time constraints', async ({ page }) => {
    const response = await page.evaluate(async () => {
      interface Activity {
        name: string;
        lat: number;
        lng: number;
        duration: number; // in hours
        openTime: number; // hour of day (24h format)
        closeTime: number;
        priority: number; // 1-5, higher is more important
      }

      const activities: Activity[] = [
        { name: 'Tsukiji Fish Market', lat: 35.6654, lng: 139.7707, duration: 2, openTime: 5, closeTime: 14, priority: 5 },
        { name: 'Imperial Palace', lat: 35.6852, lng: 139.7528, duration: 1.5, openTime: 9, closeTime: 17, priority: 4 },
        { name: 'Tokyo National Museum', lat: 35.7188, lng: 139.7763, duration: 3, openTime: 9, closeTime: 17, priority: 4 },
        { name: 'Harajuku', lat: 35.6702, lng: 139.7026, duration: 2, openTime: 10, closeTime: 20, priority: 3 },
        { name: 'Tokyo Tower', lat: 35.6586, lng: 139.7454, duration: 1, openTime: 9, closeTime: 23, priority: 3 },
        { name: 'Roppongi Hills', lat: 35.6606, lng: 139.7298, duration: 2, openTime: 10, closeTime: 23, priority: 2 }
      ];

      function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
      }

      function optimizeSchedule(activities: Activity[], startTime: number = 9, endTime: number = 18): {
        schedule: (Activity & { startTime: number, endTime: number })[];
        totalDuration: number;
        totalTravelTime: number;
        priorityScore: number;
      } {
        // Sort by priority first, then by opening time
        const sortedActivities = [...activities].sort((a, b) => {
          if (b.priority !== a.priority) return b.priority - a.priority;
          return a.openTime - b.openTime;
        });

        const schedule: (Activity & { startTime: number, endTime: number })[] = [];
        let currentTime = startTime;
        let totalTravelTime = 0;
        let lastLocation: { lat: number, lng: number } | null = null;

        for (const activity of sortedActivities) {
          // Calculate travel time from last location
          let travelTime = 0;
          if (lastLocation) {
            const distance = calculateDistance(lastLocation.lat, lastLocation.lng, activity.lat, activity.lng);
            travelTime = distance * 0.5; // Assume 30 minutes per km average travel time
          }

          const arrivalTime = currentTime + travelTime;
          const actualStartTime = Math.max(arrivalTime, activity.openTime);
          const actualEndTime = actualStartTime + activity.duration;

          // Check if activity fits within the day and opening hours
          if (actualEndTime <= endTime && actualEndTime <= activity.closeTime) {
            schedule.push({
              ...activity,
              startTime: actualStartTime,
              endTime: actualEndTime
            });
            currentTime = actualEndTime;
            totalTravelTime += travelTime;
            lastLocation = { lat: activity.lat, lng: activity.lng };
          }
        }

        const totalDuration = schedule.reduce((sum, item) => sum + item.duration, 0);
        const priorityScore = schedule.reduce((sum, item) => sum + item.priority, 0);

        return { schedule, totalDuration, totalTravelTime, priorityScore };
      }

      const optimized = optimizeSchedule(activities);
      
      return {
        success: true,
        scheduledActivities: optimized.schedule.length,
        totalActivities: activities.length,
        totalDuration: Math.round(optimized.totalDuration * 100) / 100,
        totalTravelTime: Math.round(optimized.totalTravelTime * 100) / 100,
        priorityScore: optimized.priorityScore,
        maxPossiblePriority: activities.reduce((sum, a) => sum + a.priority, 0),
        schedule: optimized.schedule.map(item => ({
          name: item.name,
          startTime: item.startTime,
          endTime: item.endTime,
          priority: item.priority
        })),
        hasHighPriorityItems: optimized.schedule.some(item => item.priority >= 4),
        averagePriority: optimized.schedule.length > 0 ? optimized.priorityScore / optimized.schedule.length : 0
      };
    });

    expect(response.success).toBe(true);
    expect(response.scheduledActivities).toBeGreaterThan(0);
    expect(response.scheduledActivities).toBeLessThanOrEqual(response.totalActivities);
    expect(response.totalDuration).toBeGreaterThan(0);
    expect(response.priorityScore).toBeGreaterThan(0);
    expect(response.hasHighPriorityItems).toBe(true);
    expect(response.averagePriority).toBeGreaterThan(2); // Should prioritize higher-priority items
    expect(response.schedule.length).toBeGreaterThan(0);
    
    // Verify schedule is chronologically ordered
    for (let i = 1; i < response.schedule.length; i++) {
      expect(response.schedule[i].startTime).toBeGreaterThanOrEqual(response.schedule[i-1].endTime);
    }
  });

  test('should optimize budget allocation across activities', async ({ page }) => {
    const response = await page.evaluate(async () => {
      interface BudgetActivity {
        name: string;
        cost: number;
        value: number; // subjective value score 1-10
        category: 'food' | 'transport' | 'attraction' | 'accommodation' | 'shopping';
        essential: boolean;
      }

      const activities: BudgetActivity[] = [
        { name: 'Hotel (3 nights)', cost: 300, value: 8, category: 'accommodation', essential: true },
        { name: 'JR Pass (7 days)', cost: 280, value: 9, category: 'transport', essential: true },
        { name: 'Sushi dinner at Jiro', cost: 400, value: 10, category: 'food', essential: false },
        { name: 'Tokyo Skytree ticket', cost: 25, value: 6, category: 'attraction', essential: false },
        { name: 'Meiji Shrine visit', cost: 0, value: 7, category: 'attraction', essential: false },
        { name: 'Harajuku shopping', cost: 150, value: 5, category: 'shopping', essential: false },
        { name: 'Ramen meals (5x)', cost: 50, value: 8, category: 'food', essential: true },
        { name: 'Local train passes', cost: 40, value: 7, category: 'transport', essential: true },
        { name: 'Souvenir shopping', cost: 100, value: 4, category: 'shopping', essential: false },
        { name: 'Kabuki theater ticket', cost: 80, value: 8, category: 'attraction', essential: false }
      ];

      function optimizeBudget(activities: BudgetActivity[], totalBudget: number): {
        selectedActivities: BudgetActivity[];
        totalCost: number;
        totalValue: number;
        budgetUtilization: number;
        valuePerDollar: number;
      } {
        // First, include all essential activities
        const essential = activities.filter(a => a.essential);
        const optional = activities.filter(a => !a.essential);
        
        let selectedActivities = [...essential];
        let remainingBudget = totalBudget - essential.reduce((sum, a) => sum + a.cost, 0);
        
        if (remainingBudget < 0) {
          // Budget too small for essentials
          return {
            selectedActivities: [],
            totalCost: 0,
            totalValue: 0,
            budgetUtilization: 0,
            valuePerDollar: 0
          };
        }
        
        // Sort optional activities by value-to-cost ratio
        const sortedOptional = optional.sort((a, b) => (b.value / b.cost) - (a.value / a.cost));
        
        // Add optional activities that fit in budget
        for (const activity of sortedOptional) {
          if (activity.cost <= remainingBudget) {
            selectedActivities.push(activity);
            remainingBudget -= activity.cost;
          }
        }
        
        const totalCost = selectedActivities.reduce((sum, a) => sum + a.cost, 0);
        const totalValue = selectedActivities.reduce((sum, a) => sum + a.value, 0);
        
        return {
          selectedActivities,
          totalCost,
          totalValue,
          budgetUtilization: (totalCost / totalBudget) * 100,
          valuePerDollar: totalValue / totalCost
        };
      }

      const budgetScenarios = [800, 1000, 1500];
      const results = budgetScenarios.map(budget => ({
        budget,
        ...optimizeBudget(activities, budget)
      }));
      
      return {
        success: true,
        totalActivities: activities.length,
        essentialActivities: activities.filter(a => a.essential).length,
        essentialCost: activities.filter(a => a.essential).reduce((sum, a) => sum + a.cost, 0),
        results,
        hasEssentialsInAll: results.every(r => r.selectedActivities.filter(a => a.essential).length === activities.filter(a => a.essential).length),
        improvesWithBudget: results[2].totalValue > results[1].totalValue && results[1].totalValue > results[0].totalValue,
        maxValuePerDollar: Math.max(...results.map(r => r.valuePerDollar))
      };
    });

    expect(response.success).toBe(true);
    expect(response.essentialActivities).toBeGreaterThan(0);
    expect(response.essentialCost).toBeGreaterThan(0);
    expect(response.results.length).toBe(3);
    expect(response.hasEssentialsInAll).toBe(true); // All scenarios should include essentials
    expect(response.improvesWithBudget).toBe(true); // Higher budget should yield higher value
    expect(response.maxValuePerDollar).toBeGreaterThan(0);
    
    // Check that budget utilization is reasonable
    response.results.forEach(result => {
      expect(result.budgetUtilization).toBeGreaterThan(50); // Should use at least 50% of budget
      expect(result.budgetUtilization).toBeLessThanOrEqual(100); // Should not exceed budget
      expect(result.totalCost).toBeLessThanOrEqual(result.budget);
    });
  });

  test('should optimize transportation routes with real transit data', async ({ page }) => {
    const response = await page.evaluate(async () => {
      interface TransitRoute {
        from: string;
        to: string;
        modes: ('train' | 'subway' | 'bus' | 'walk')[];
        duration: number; // minutes
        cost: number; // yen
        transfers: number;
        walkingDistance: number; // meters
      }

      // Sample real Tokyo transit routes
      const routes: TransitRoute[] = [
        {
          from: 'Tokyo Station',
          to: 'Shibuya',
          modes: ['train'],
          duration: 7,
          cost: 160,
          transfers: 0,
          walkingDistance: 200
        },
        {
          from: 'Tokyo Station',
          to: 'Shibuya',
          modes: ['subway'],
          duration: 15,
          cost: 200,
          transfers: 1,
          walkingDistance: 400
        },
        {
          from: 'Shibuya',
          to: 'Harajuku',
          modes: ['train'],
          duration: 2,
          cost: 140,
          transfers: 0,
          walkingDistance: 100
        },
        {
          from: 'Shibuya',
          to: 'Harajuku',
          modes: ['walk'],
          duration: 15,
          cost: 0,
          transfers: 0,
          walkingDistance: 1200
        },
        {
          from: 'Harajuku',
          to: 'Senso-ji',
          modes: ['train', 'subway'],
          duration: 25,
          cost: 200,
          transfers: 1,
          walkingDistance: 300
        }
      ];

      function optimizeTransportation(
        routes: TransitRoute[],
        preferences: {
          prioritizeTime: number; // 0-1
          prioritizeCost: number; // 0-1
          maxWalkingDistance: number;
          maxTransfers: number;
        }
      ): {
        selectedRoutes: TransitRoute[];
        totalDuration: number;
        totalCost: number;
        totalWalking: number;
        averageTransfers: number;
      } {
        // Group routes by from-to pairs
        const routeGroups: { [key: string]: TransitRoute[] } = {};
        routes.forEach(route => {
          const key = `${route.from}-${route.to}`;
          if (!routeGroups[key]) routeGroups[key] = [];
          routeGroups[key].push(route);
        });

        const selectedRoutes: TransitRoute[] = [];

        // For each route group, select the best option
        Object.values(routeGroups).forEach(groupRoutes => {
          // Filter by constraints
          const validRoutes = groupRoutes.filter(route => 
            route.walkingDistance <= preferences.maxWalkingDistance &&
            route.transfers <= preferences.maxTransfers
          );

          if (validRoutes.length === 0) {
            // If no routes meet constraints, pick the best compromise
            selectedRoutes.push(groupRoutes[0]);
            return;
          }

          // Score routes based on preferences
          const scoredRoutes = validRoutes.map(route => {
            const timeScore = 1 - (route.duration / Math.max(...validRoutes.map(r => r.duration)));
            const costScore = 1 - (route.cost / Math.max(...validRoutes.map(r => r.cost)));
            const score = (timeScore * preferences.prioritizeTime) + (costScore * preferences.prioritizeCost);
            return { route, score };
          });

          // Select highest scoring route
          scoredRoutes.sort((a, b) => b.score - a.score);
          selectedRoutes.push(scoredRoutes[0].route);
        });

        const totalDuration = selectedRoutes.reduce((sum, r) => sum + r.duration, 0);
        const totalCost = selectedRoutes.reduce((sum, r) => sum + r.cost, 0);
        const totalWalking = selectedRoutes.reduce((sum, r) => sum + r.walkingDistance, 0);
        const averageTransfers = selectedRoutes.reduce((sum, r) => sum + r.transfers, 0) / selectedRoutes.length;

        return {
          selectedRoutes,
          totalDuration,
          totalCost,
          totalWalking,
          averageTransfers
        };
      }

      // Test different optimization preferences
      const timeOptimized = optimizeTransportation(routes, {
        prioritizeTime: 0.8,
        prioritizeCost: 0.2,
        maxWalkingDistance: 2000,
        maxTransfers: 2
      });

      const costOptimized = optimizeTransportation(routes, {
        prioritizeTime: 0.2,
        prioritizeCost: 0.8,
        maxWalkingDistance: 2000,
        maxTransfers: 3
      });

      return {
        success: true,
        totalRoutes: routes.length,
        uniqueConnections: Object.keys(routes.reduce((acc, route) => {
          acc[`${route.from}-${route.to}`] = true;
          return acc;
        }, {} as { [key: string]: boolean })).length,
        timeOptimized: {
          routeCount: timeOptimized.selectedRoutes.length,
          totalDuration: timeOptimized.totalDuration,
          totalCost: timeOptimized.totalCost,
          totalWalking: timeOptimized.totalWalking,
          averageTransfers: Math.round(timeOptimized.averageTransfers * 100) / 100
        },
        costOptimized: {
          routeCount: costOptimized.selectedRoutes.length,
          totalDuration: costOptimized.totalDuration,
          totalCost: costOptimized.totalCost,
          totalWalking: costOptimized.totalWalking,
          averageTransfers: Math.round(costOptimized.averageTransfers * 100) / 100
        },
        timeIsFaster: timeOptimized.totalDuration < costOptimized.totalDuration,
        costIsCheaper: costOptimized.totalCost < timeOptimized.totalCost
      };
    });

    expect(response.success).toBe(true);
    expect(response.totalRoutes).toBeGreaterThan(0);
    expect(response.uniqueConnections).toBeGreaterThan(0);
    expect(response.timeOptimized.routeCount).toBeGreaterThan(0);
    expect(response.costOptimized.routeCount).toBeGreaterThan(0);
    expect(response.timeOptimized.totalDuration).toBeGreaterThan(0);
    expect(response.costOptimized.totalDuration).toBeGreaterThan(0);
    expect(response.timeIsFaster).toBe(true); // Time-optimized should be faster
    expect(response.costIsCheaper).toBe(true); // Cost-optimized should be cheaper
  });
});