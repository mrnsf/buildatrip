import React, { useState } from 'react';
import { TripData, calculateTripDuration } from '../types/trip';
import { MapPin, Calendar, DollarSign, ChevronDown, ChevronUp, Trash2, Edit, Plane, Hotel, Camera } from 'lucide-react';

interface TripCardProps {
  trip: TripData;
  onSelect: (trip: TripData) => void;
  onUpdate: (trip: TripData) => void;
  onDelete: (tripId: string) => void;
  isSelected: boolean;
  className?: string;
}

export const TripCard: React.FC<TripCardProps> = ({
  trip,
  onSelect,
  onUpdate,
  onDelete,
  isSelected,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(trip.title);

  const duration = calculateTripDuration(trip);
  const totalCost = trip.budget?.spent || 0;
  const currency = trip.currency || 'USD';

  const handleSaveEdit = () => {
    if (editTitle.trim() && editTitle !== trip.title) {
      onUpdate({
        ...trip,
        title: editTitle.trim(),
        updatedAt: new Date().toISOString()
      });
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditTitle(trip.title);
    setIsEditing(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDateRange = () => {
    if (!trip.dates) return 'Dates not set';
    
    const start = new Date(trip.dates.start);
    const end = new Date(trip.dates.end);
    
    const startStr = start.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
    const endStr = end.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
    
    return `${startStr} - ${endStr}`;
  };

  return (
    <div className={`bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2 group cursor-pointer ${
      isSelected ? 'ring-2 ring-indigo-500 shadow-xl' : ''
    } ${className}`}>
      {/* Card Header with Gradient Overlay */}
      <div className="relative p-6">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-cyan-500/10 rounded-t-2xl" />
        <div className="relative flex items-start justify-between mb-4">
          <div className="flex-1">
            {isEditing ? (
              <div className="flex items-center space-x-3">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="text-2xl font-bold bg-transparent border-b-2 border-indigo-400 focus:outline-none focus:border-indigo-500 flex-1 text-gray-800 transition-colors"
                  onKeyPress={(e) => e.key === 'Enter' && handleSaveEdit()}
                  onBlur={handleSaveEdit}
                  placeholder="Enter trip title"
                  aria-label="Edit trip title"
                  autoFocus
                />
                <button
                  onClick={handleCancelEdit}
                  className="text-red-500 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                >
                  ×
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent group-hover:from-indigo-600 group-hover:to-cyan-600 transition-all duration-300 mb-1">{trip.title}</h3>
                <button
                   onClick={() => setIsEditing(true)}
                   className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-300"
                   aria-label="Edit trip title"
                   title="Edit trip title"
                 >
                   <Edit className="w-4 h-4" />
                 </button>
              </div>
            )}
            
            <div className="flex items-center space-x-2 mt-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500">
                <MapPin className="w-4 h-4 text-white" />
              </div>
              <span className="text-gray-600 font-medium">{trip.destination}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsEditing(true)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Edit trip"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(trip.id)}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete trip"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Trip Summary with Modern Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="relative overflow-hidden p-4 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100">
            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-blue-400/20 to-indigo-400/20 rounded-full -mr-8 -mt-8" />
            <div className="relative">
              <div className="p-2 w-fit rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 mb-3">
                <Calendar className="w-4 h-4 text-white" />
              </div>
              <div className="text-sm font-medium text-gray-600 mb-1">Duration</div>
              <div className="font-bold text-gray-900 text-lg">{formatDateRange()}</div>
              {duration > 0 && (
                <div className="text-xs text-gray-500 mt-1">{duration} days</div>
              )}
            </div>
          </div>
          
          <div className="relative overflow-hidden p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-100">
            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-emerald-400/20 to-green-400/20 rounded-full -mr-8 -mt-8" />
            <div className="relative">
              <div className="p-2 w-fit rounded-lg bg-gradient-to-r from-emerald-500 to-green-500 mb-3">
                <DollarSign className="w-4 h-4 text-white" />
              </div>
              <div className="text-sm font-medium text-gray-600 mb-1">Total Cost</div>
              <div className="font-bold text-gray-900 text-lg">
                {totalCost > 0 ? formatCurrency(totalCost) : 'No cost yet'}
              </div>
              <div className="text-xs text-gray-500 mt-1">Total spent</div>
            </div>
          </div>
        </div>

        {/* Trip Components Summary */}
        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
          {trip.transportation.length > 0 && (
            <div className="flex items-center space-x-1">
              <Plane className="w-4 h-4" />
              <span>{trip.transportation.length}</span>
            </div>
          )}
          {trip.accommodations.length > 0 && (
            <div className="flex items-center space-x-1">
              <Hotel className="w-4 h-4" />
              <span>{trip.accommodations.length}</span>
            </div>
          )}
          {trip.activities.length > 0 && (
            <div className="flex items-center space-x-1">
              <Camera className="w-4 h-4" />
              <span>{trip.activities.length}</span>
            </div>
          )}
        </div>

        {/* Expand/Collapse Button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-center space-x-2 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors"
        >
          <span>{isExpanded ? 'Show less' : 'Show details'}</span>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="border-t border-gray-200 bg-gray-50 p-6 space-y-4 transition-all duration-300">
          {/* Transportation */}
          {trip.transportation.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2 flex items-center space-x-2">
                <Plane className="w-4 h-4 text-blue-600" />
                <span>Transportation</span>
              </h4>
              <div className="space-y-2">
                {trip.transportation.map((transport) => (
                  <div key={transport.id} className="bg-white rounded-lg p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{transport.departure.location.name} → {transport.arrival.location.name}</div>
                        <div className="text-gray-500">
                          {new Date(transport.departure.time).toLocaleDateString()} • {transport.type}
                        </div>
                      </div>
                      {transport.price && (
                        <div className="text-right">
                          <div className="font-medium">{formatCurrency(transport.price.amount)}</div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Accommodations */}
          {trip.accommodations.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2 flex items-center space-x-2">
                <Hotel className="w-4 h-4 text-green-600" />
                <span>Accommodations</span>
              </h4>
              <div className="space-y-2">
                {trip.accommodations.map((accommodation) => (
                  <div key={accommodation.id} className="bg-white rounded-lg p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{accommodation.name}</div>
                        <div className="text-gray-500">
                          {new Date(accommodation.checkIn).toLocaleDateString()} - {new Date(accommodation.checkOut).toLocaleDateString()}
                        </div>
                      </div>
                      {accommodation.price && (
                        <div className="text-right">
                          <div className="font-medium">{formatCurrency(accommodation.price.amount)}</div>
                          <div className="text-gray-500">per {accommodation.price.per || 'night'}</div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Activities */}
          {trip.activities.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2 flex items-center space-x-2">
                <Camera className="w-4 h-4 text-purple-600" />
                <span>Activities</span>
              </h4>
              <div className="space-y-2">
                {trip.activities.slice(0, 3).map((activity) => (
                  <div key={activity.id} className="bg-white rounded-lg p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{activity.name}</div>
                        <div className="text-gray-500">
                          {new Date(activity.date).toLocaleDateString()}
                        </div>
                      </div>
                      {activity.price && (
                        <div className="text-right">
                          <div className="font-medium">{formatCurrency(activity.price.amount)}</div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {trip.activities.length > 3 && (
                  <div className="text-center text-sm text-gray-500 py-2">
                    +{trip.activities.length - 3} more activities
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Select Trip Button */}
          <button
            onClick={() => onSelect(trip)}
            className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
              isSelected
                ? 'bg-blue-600 text-white'
                : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
            }`}
          >
            {isSelected ? 'Selected' : 'View with AI Assistant'}
          </button>
        </div>
      )}
    </div>
  );
};

export default TripCard;