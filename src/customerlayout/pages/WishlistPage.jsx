import React from 'react';
import { useWishlist } from '../components/WishlistContext';
import { useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import "./Wishlist.css";

const WishlistPage = () => {

    const {
        wishlist,
        loading,
        error,
        removeFromWishlist
    } = useWishlist();

    const navigate = useNavigate();

    return (
        <div className='wishlist-page'>

            <div className="wishlist-header">
                <div>
                    <h1>My Wishlist</h1>
                    <p>Your favourite products are saved here</p>
                </div>

                <span>{wishlist.length} Items</span>
            </div>

            {loading ? (

                <div className="empty-wishlist">
                    <p>Loading your wishlist...</p>
                </div>

            ) : error ? (

                <div className="empty-wishlist">
                    <p>{error}</p>
                </div>

            ) : wishlist.length === 0 ? (

                <div className="empty-wishlist">
                    <Heart size={50} />

                    <h2>Your wishlist is empty</h2>

                    <p>You haven't added any products to your wishlist yet.</p>

                    <button onClick={() => navigate('/shop')}>
                        Continue Shopping
                    </button>
                </div>

            ) : (

                <div className="wishlist-products">

                    {wishlist.map((product) => (

                        <div className="wishlist-card" key={product.id}>

                            <img
                                src={product.image}
                                alt={product.product}
                            />

                            <div className="wishlist-product-details">

                                <h3>{product.product}</h3>

                                <p>{product.category}</p>

                                <h4>₹{product.price}</h4>

                                <button
                                    onClick={() => navigate(`/product/${product.slug}`)}
                                >
                                    <ShoppingCart size={17} />
                                    View Product
                                </button>

                            </div>

                            <button
                                className="remove-wishlist"
                                onClick={() => removeFromWishlist(product.id)}
                            >
                                <Trash2 size={18} />
                            </button>

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
};

export default WishlistPage;