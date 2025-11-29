import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useStore } from '../../store';
import { ChevronLeft, Star, Clock, MapPin, Phone, Plus } from 'lucide-react';
import { cn, Button, Badge } from '../../components/ui/UIComponents';

export const RestaurantDetails = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { restaurants, products, categories, addToCart } = useStore();

    const restaurant = restaurants.find(r => r.id === id);
    const restaurantProducts = products.filter(p => p.restaurantId === id && !p.isDeleted && p.isVisible !== false);

    if (!restaurant) {
        return (
            <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center p-6">
                <p className="text-stone-500 mb-4">Restaurant not found.</p>
                <Button onClick={() => navigate('/client')}>Go Home</Button>
            </div>
        );
    }

    return (
        <div className="pb-24 bg-stone-50 min-h-screen">
            {/* Hero Section */}
            <div className="relative h-64 bg-stone-900">
                <img
                    src={restaurant.image}
                    alt={restaurant.name}
                    className="w-full h-full object-cover opacity-70"
                    onError={(e) => e.currentTarget.src = 'https://placehold.co/800x400?text=Restaurant'}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                <div className="absolute top-4 left-4 z-10">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/30 transition-colors"
                    >
                        <ChevronLeft size={24} />
                    </button>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                    <h1 className="text-3xl font-serif font-bold mb-2">{restaurant.name}</h1>
                    <div className="flex flex-wrap gap-4 text-sm font-medium text-white/90">
                        <div className="flex items-center gap-1">
                            <Star size={16} className="text-yellow-400 fill-yellow-400" />
                            <span>{restaurant.rating} ({restaurant.reviewCount})</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Clock size={16} />
                            <span>{restaurant.deliveryTime} min</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <MapPin size={16} />
                            <span>{restaurant.address}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="p-6">
                {/* Description */}
                <p className="text-stone-600 text-sm leading-relaxed mb-8">
                    {restaurant.description}
                </p>

                {/* Menu Section */}
                <h2 className="font-bold text-xl text-secondary mb-6 font-serif">Menu</h2>

                {restaurantProducts.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                        {restaurantProducts.map(p => (
                            <Link to={`/client/product/${p.id}`} key={p.id}>
                                <div className="bg-white rounded-xl p-3 shadow-sm border border-stone-100 flex gap-4 hover:shadow-md transition-shadow">
                                    <div className="w-24 h-24 bg-stone-100 rounded-lg overflow-hidden shrink-0">
                                        <img
                                            src={p.image}
                                            alt={p.name}
                                            className="w-full h-full object-cover"
                                            onError={(e) => e.currentTarget.src = 'https://placehold.co/200x200?text=Food'}
                                        />
                                    </div>
                                    <div className="flex-1 flex flex-col justify-between py-1">
                                        <div>
                                            <div className="flex justify-between items-start">
                                                <h3 className="font-bold text-secondary line-clamp-1">{p.name}</h3>
                                                <span className="font-bold text-primary text-sm whitespace-nowrap">{p.price} DH</span>
                                            </div>
                                            <p className="text-xs text-stone-400 mt-1 line-clamp-2">{p.description}</p>
                                        </div>
                                        <div className="flex justify-between items-end mt-2">
                                            <Badge variant="default" className="text-[10px] px-2 py-0.5 bg-stone-100 text-stone-500 border-none">
                                                {categories.find(c => c.id === p.category)?.name}
                                            </Badge>
                                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-colors">
                                                <Plus size={18} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 bg-white rounded-xl border border-dashed border-stone-200">
                        <p className="text-stone-400">No products available at the moment.</p>
                    </div>
                )}
            </div>
        </div>
    );
};
