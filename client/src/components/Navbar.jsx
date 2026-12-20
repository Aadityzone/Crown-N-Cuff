import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import NotificationBell from './NotificationBell';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  Settings,
  LogOut,
  ArrowUpRight
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartItems } = useCart();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const totalCartQty = cartItems.reduce(
    (acc, item) => acc + item.quantity,
    0
  );

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 35);
    };

    handleScroll();

    window.addEventListener('scroll', handleScroll, {
      passive: true
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();

    if (searchQuery.trim()) {
      navigate(
        `/search?q=${encodeURIComponent(searchQuery.trim())}`
      );

      setSearchQuery('');
      setIsSearchOpen(false);
    }
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Watches', path: '/watches' },
    { name: 'Sunglasses', path: '/sunglasses' },
    { name: 'Perfumes', path: '/perfumes' },
    { name: 'Shop All', path: '/shop' }
  ];

  return (
    <>
      {/* =========================================================
          NAVBAR
      ========================================================== */}

      <nav
        className={`
          fixed top-0 left-0 w-full z-[100]
          transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)]
          ${isScrolled
            ? 'bg-black/80 backdrop-blur-xl border-b border-white/[0.08] py-3'
            : 'bg-transparent border-b border-transparent py-5'
          }
        `}
      >

        {/* subtle top line */}
        <div
          className={`
            absolute top-0 left-0 h-px bg-crimson
            transition-all duration-1000
            ${isScrolled ? 'w-full opacity-100' : 'w-0 opacity-0'}
          `}
        />

        <div className="max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-12">

          <div className="relative flex items-center justify-between">

            {/* =====================================================
                LOGO
            ====================================================== */}

            <Link
              to="/"
              className="relative z-10 group flex items-center"
            >

              <img
                src="/crown-cuff-logo.png"
                alt="Crown $ Cuff"
                className="
                  h-[54px]
                  sm:h-[60px]
                  lg:h-[64px]
                  w-auto
                  object-contain
                  transition-all duration-500
                  group-hover:scale-[1.04]
                  -my-2
                "
              />

            </Link>


            {/* =====================================================
                DESKTOP NAVIGATION
            ====================================================== */}

            <div className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center">

              <div className="flex items-center gap-8 xl:gap-10">

                {navItems.map((item) => (

                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `
                      group relative py-3
                      text-[10px]
                      uppercase
                      tracking-[0.28em]
                      font-medium
                      transition-colors duration-300
                      ${isActive
                        ? 'text-white'
                        : 'text-white/55 hover:text-white'
                      }
                      `
                    }
                  >

                    {({ isActive }) => (
                      <>
                        <span>
                          {item.name}
                        </span>

                        {/* animated underline */}
                        <span
                          className={`
                            absolute
                            left-0
                            -bottom-0.5
                            h-px
                            bg-crimson
                            transition-all duration-500
                            ease-[cubic-bezier(.16,1,.3,1)]
                            ${isActive
                              ? 'w-full'
                              : 'w-0 group-hover:w-full'
                            }
                          `}
                        />

                      </>
                    )}

                  </NavLink>

                ))}

              </div>

            </div>


            {/* =====================================================
                RIGHT ACTIONS
            ====================================================== */}

            <div className="flex items-center gap-3 sm:gap-5">

              {/* SEARCH */}

              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                aria-label="Search"
                className="
                  group
                  relative
                  w-9
                  h-9
                  flex
                  items-center
                  justify-center
                  text-white/65
                  hover:text-white
                  transition-colors duration-300
                "
              >

                <Search
                  className="
                    w-[18px]
                    h-[18px]
                    transition-transform duration-500
                    group-hover:scale-110
                  "
                />

              </button>
              {/* NOTIFICATIONS */}
              <NotificationBell />

              {/* WISHLIST */}

              <Link
                to="/wishlist"
                aria-label="Wishlist"
                className="
                  group
                  relative
                  w-9
                  h-9
                  flex
                  items-center
                  justify-center
                  text-white/65
                  hover:text-white
                  transition-colors duration-300
                "
              >

                <Heart
                  className="
                    w-[18px]
                    h-[18px]
                    transition-all duration-500
                    group-hover:scale-110
                    group-hover:fill-crimson
                    group-hover:text-crimson
                  "
                />

                {wishlist.length > 0 && (

                  <span
                    className="
                      absolute
                      top-0
                      right-0
                      min-w-[15px]
                      h-[15px]
                      px-1
                      rounded-full
                      bg-crimson
                      text-white
                      text-[8px]
                      flex
                      items-center
                      justify-center
                      font-bold
                    "
                  >
                    {wishlist.length}
                  </span>

                )}

              </Link>


              {/* CART */}

              <Link
                to="/cart"
                aria-label="Shopping Cart"
                className="
                  group
                  relative
                  w-9
                  h-9
                  flex
                  items-center
                  justify-center
                  text-white/65
                  hover:text-white
                  transition-colors duration-300
                "
              >

                <ShoppingBag
                  className="
                    w-[18px]
                    h-[18px]
                    transition-transform duration-500
                    group-hover:scale-110
                  "
                />

                {totalCartQty > 0 && (

                  <span
                    className="
                      absolute
                      top-0
                      right-0
                      min-w-[15px]
                      h-[15px]
                      px-1
                      rounded-full
                      bg-crimson
                      text-white
                      text-[8px]
                      flex
                      items-center
                      justify-center
                      font-bold
                    "
                  >
                    {totalCartQty}
                  </span>

                )}

              </Link>


              {/* ACCOUNT */}

              <div className="relative group hidden sm:block">

                {user ? (

                  <>

                    <Link
                      to={
                        user.role === 'admin'
                          ? '/admin'
                          : '/my-account'
                      }
                      aria-label="Account"
                      className="
                        flex
                        items-center
                        gap-2
                        h-9
                        text-white/65
                        hover:text-white
                        transition-colors duration-300
                      "
                    >

                      <User
                        className="
                          w-[18px]
                          h-[18px]
                          transition-transform duration-500
                          group-hover:scale-110
                        "
                      />

                      <span className="hidden xl:block text-[9px] uppercase tracking-[0.2em] max-w-[70px] truncate">
                        {user.name.split(' ')[0]}
                      </span>

                    </Link>


                    {/* ACCOUNT DROPDOWN */}

                    <div
                      className="
                        absolute
                        right-0
                        top-full
                        pt-4
                        opacity-0
                        invisible
                        translate-y-2
                        group-hover:opacity-100
                        group-hover:visible
                        group-hover:translate-y-0
                        transition-all duration-300
                      "
                    >

                      <div
                        className="
                          w-56
                          bg-[#090909]
                          border
                          border-white/10
                          shadow-2xl
                          p-2
                        "
                      >

                        <div className="px-4 py-3 border-b border-white/5 mb-1">

                          <p className="text-[9px] uppercase tracking-[0.25em] text-white/30">
                            Signed in as
                          </p>

                          <p className="text-xs text-white/80 mt-1 truncate">
                            {user.email}
                          </p>

                        </div>


                        {user.role === 'admin' ? (

                          <Link
                            to="/admin"
                            className="
                              flex
                              items-center
                              justify-between
                              px-4
                              py-3
                              text-[10px]
                              uppercase
                              tracking-[0.18em]
                              text-white/60
                              hover:text-white
                              hover:bg-white/[0.04]
                              transition-colors
                            "
                          >

                            <span className="flex items-center gap-3">
                              <Settings className="w-4 h-4" />
                              Admin Dashboard
                            </span>

                            <ArrowUpRight className="w-3 h-3" />

                          </Link>

                        ) : (

                          <Link
                            to="/my-account"
                            className="
                              flex
                              items-center
                              justify-between
                              px-4
                              py-3
                              text-[10px]
                              uppercase
                              tracking-[0.18em]
                              text-white/60
                              hover:text-white
                              hover:bg-white/[0.04]
                              transition-colors
                            "
                          >

                            <span className="flex items-center gap-3">
                              <User className="w-4 h-4" />
                              My Account
                            </span>

                            <ArrowUpRight className="w-3 h-3" />

                          </Link>

                        )}


                        <button
                          onClick={logout}
                          className="
                            flex
                            items-center
                            gap-3
                            w-full
                            px-4
                            py-3
                            text-[10px]
                            uppercase
                            tracking-[0.18em]
                            text-white/45
                            hover:text-red-400
                            hover:bg-red-950/20
                            transition-colors
                          "
                        >

                          <LogOut className="w-4 h-4" />

                          Log Out

                        </button>

                      </div>

                    </div>

                  </>

                ) : (

                  <Link
                    to="/login"
                    aria-label="Login"
                    className="
                      w-9
                      h-9
                      flex
                      items-center
                      justify-center
                      text-white/65
                      hover:text-white
                      transition-colors
                    "
                  >

                    <User className="w-[18px] h-[18px]" />

                  </Link>

                )}

              </div>


              {/* MOBILE MENU BUTTON */}

              <button
                onClick={() =>
                  setIsMobileMenuOpen(!isMobileMenuOpen)
                }
                aria-label="Toggle Menu"
                className="
                  lg:hidden
                  w-9
                  h-9
                  flex
                  items-center
                  justify-center
                  text-white/70
                  hover:text-white
                  transition-colors
                "
              >

                {isMobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}

              </button>

            </div>

          </div>

        </div>


        {/* =========================================================
            DESKTOP SEARCH PANEL
        ========================================================== */}

        <div
          className={`
            absolute
            left-0
            top-full
            w-full
            overflow-hidden
            transition-all duration-500
            ${isSearchOpen
              ? 'max-h-32 opacity-100'
              : 'max-h-0 opacity-0'
            }
          `}
        >

          <div className="bg-black/95 backdrop-blur-xl border-y border-white/[0.08]">

            <form
              onSubmit={handleSearchSubmit}
              className="max-w-3xl mx-auto px-6 py-5 flex items-center gap-4"
            >

              <Search className="w-5 h-5 text-white/30 flex-shrink-0" />

              <input
                type="text"
                placeholder="Search watches, sunglasses, perfumes..."
                value={searchQuery}
                onChange={(e) =>
                  setSearchQuery(e.target.value)
                }
                autoFocus={isSearchOpen}
                className="
                  flex-1
                  bg-transparent
                  text-white
                  placeholder-white/25
                  text-sm
                  outline-none
                  tracking-wide
                "
              />

              <button
                type="submit"
                className="
                  text-[9px]
                  uppercase
                  tracking-[0.25em]
                  text-white/50
                  hover:text-crimson
                  transition-colors
                "
              >
                Search
              </button>

            </form>

          </div>

        </div>

      </nav>


      {/* ===========================================================
          MOBILE FULL SCREEN MENU
      =========================================================== */}

      <div
        className={`
          fixed
          inset-0
          z-[90]
          bg-black
          lg:hidden
          transition-all duration-700
          ${isMobileMenuOpen
            ? 'opacity-100 visible'
            : 'opacity-0 invisible pointer-events-none'
          }
        `}
      >

        {/* Background typography */}

        <div
          className="
            absolute
            inset-0
            flex
            items-center
            justify-center
            pointer-events-none
            select-none
          "
        >

          <span
            className="
              font-bold
              text-[30vw]
              tracking-[-0.08em]
              text-white/[0.025]
            "
          >
            CC
          </span>

        </div>


        <div className="relative h-full flex flex-col justify-center px-8 pt-20 pb-10">

          <div className="mb-10">

            <p className="text-crimson text-[9px] uppercase tracking-[0.45em]">
              Explore
            </p>

          </div>


          <div className="flex flex-col">

            {navItems.map((item, index) => (

              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeMobileMenu}
                className="
                  group
                  relative
                  py-4
                  border-b
                  border-white/[0.08]
                  flex
                  items-center
                  justify-between
                "
              >

                <div className="flex items-center gap-5">

                  <span className="text-[8px] text-white/20 tracking-widest">
                    0{index + 1}
                  </span>

                  <span
                    className="
                      font-playfair
                      text-4xl
                      text-white/75
                      group-hover:text-white
                      group-hover:translate-x-2
                      transition-all duration-500
                    "
                  >
                    {item.name}
                  </span>

                </div>

                <ArrowUpRight
                  className="
                    w-5
                    h-5
                    text-white/20
                    group-hover:text-crimson
                    group-hover:translate-x-1
                    group-hover:-translate-y-1
                    transition-all duration-500
                  "
                />

              </NavLink>

            ))}

          </div>


          {/* Mobile actions */}

          <div className="mt-10 flex items-center gap-6">

            <Link
              to="/wishlist"
              onClick={closeMobileMenu}
              className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-white/50 hover:text-white"
            >
              <Heart className="w-4 h-4" />
              Wishlist
              {wishlist.length > 0 && (
                <span className="text-crimson">
                  {wishlist.length}
                </span>
              )}
            </Link>


            <Link
              to="/cart"
              onClick={closeMobileMenu}
              className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-white/50 hover:text-white"
            >
              <ShoppingBag className="w-4 h-4" />
              Cart
              {totalCartQty > 0 && (
                <span className="text-crimson">
                  {totalCartQty}
                </span>
              )}
            </Link>

          </div>


          {/* Mobile account */}

          <div className="mt-auto pt-8">

            {user ? (

              <div className="flex flex-col gap-4">

                <Link
                  to={
                    user.role === 'admin'
                      ? '/admin'
                      : '/my-account'
                  }
                  onClick={closeMobileMenu}
                  className="
                    flex
                    items-center
                    justify-between
                    text-[10px]
                    uppercase
                    tracking-[0.25em]
                    text-white/60
                    hover:text-white
                  "
                >

                  <span className="flex items-center gap-3">
                    <User className="w-4 h-4" />

                    {user.role === 'admin'
                      ? 'Admin Dashboard'
                      : 'My Account'}
                  </span>

                  <ArrowUpRight className="w-4 h-4" />

                </Link>


                <button
                  onClick={() => {
                    closeMobileMenu();
                    logout();
                  }}
                  className="
                    flex
                    items-center
                    gap-3
                    text-[10px]
                    uppercase
                    tracking-[0.25em]
                    text-red-500
                  "
                >

                  <LogOut className="w-4 h-4" />

                  Log Out

                </button>

              </div>

            ) : (

              <Link
                to="/login"
                onClick={closeMobileMenu}
                className="
                  flex
                  items-center
                  justify-between
                  text-[10px]
                  uppercase
                  tracking-[0.25em]
                  text-white/60
                  hover:text-white
                "
              >

                <span className="flex items-center gap-3">

                  <User className="w-4 h-4" />

                  Sign In / Create Account

                </span>

                <ArrowUpRight className="w-4 h-4" />

              </Link>

            )}

          </div>

        </div>

      </div>

    </>
  );
};

export default Navbar;