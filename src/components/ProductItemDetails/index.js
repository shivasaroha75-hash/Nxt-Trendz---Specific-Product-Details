import {Component} from 'react'
import {Link} from 'react-router-dom'
import Loader from 'react-loader-spinner'
import Cookies from 'js-cookie'
import {BsPlusSquare, BsDashSquare} from 'react-icons/bs'

import Header from '../Header'
import SimilarProductItem from '../SimilarProductItem'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class ProductItemDetails extends Component {
  state = {
    prodcutDetails: {},
    similarProducts: [],
    quantity: 1,
    apiStatus: apiStatusConstants.initial,
  }

  componentDidMount() {
    this.getProductDetails()
  }

  getProductDetails = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})
    const {quantity} = this.state
    const {match} = this.props
    const {id} = match.params
    const url = `https://apis.ccbp.in/products/${id}`
    const jwtToken = Cookies.get('jwt_token')
    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }
    const response = await fetch(url, options)
    if (response.ok) {
      this.setState({apiStatus: apiStatusConstants.success})
      const data = await response.json()
      const updatedData = {
        availability: data.availability,
        brand: data.brand,
        description: data.description,
        id: data.id,
        imageUrl: data.image_url,
        price: data.price,
        rating: data.rating,
        style: data.style,
        title: data.title,
        totalReviews: data.total_reviews,
      }
      const updatedSimilarProducts = data.similar_products.map(each => ({
        availability: each.availability,
        brand: each.brand,
        description: each.description,
        id: each.id,
        imageUrl: each.image_url,
        price: each.price,
        rating: each.rating,
        style: each.style,
        title: each.title,
        totalReviews: each.total_reviews,
      }))

      this.setState({
        prodcutDetails: {...updatedData, quantity},
        similarProducts: updatedSimilarProducts,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  decreaseQuantity = () => {
    const {quantity} = this.state
    if (quantity > 1) {
      this.setState(
        prevState => ({quantity: prevState.quantity - 1}),
        this.getProductDetails,
      )
    }
  }

  increaseQuantity = () => {
    const {quantity} = this.state
    if (quantity < 10) {
      this.setState(
        prevState => ({quantity: prevState.quantity + 1}),
        this.getProductDetails,
      )
    }
  }

  renderProductsListView = () => {
    const {prodcutDetails, similarProducts} = this.state
    return (
      <>
        <div className="product-item-details-container">
          <div className="left-image-container">
            <img
              alt="product"
              className="product-img"
              src={prodcutDetails.imageUrl}
            />
          </div>

          <div className="right-text-container">
            <h1 className="product-item-heading">{prodcutDetails.title}</h1>
            <p className="price">Rs {prodcutDetails.price}/-</p>
            <div className="rating-reviews-container">
              <div className="rating-container">
                <p className="rating">{prodcutDetails.rating}</p>
                <img
                  src="https://assets.ccbp.in/frontend/react-js/star-img.png"
                  alt="star"
                  className="star"
                />
              </div>
              <p className="reviews">{prodcutDetails.totalReviews} Reviews</p>
            </div>
            <p className="description">{prodcutDetails.description}</p>
            <p className="availability-para">
              Available:{' '}
              <span className="availability-span">
                {prodcutDetails.availability}
              </span>
            </p>
            <p className="availability-para">
              Brand:{' '}
              <span className="availability-span">{prodcutDetails.brand}</span>
            </p>
            <hr className="line" />
            <div className="plus-minus-button-container">
              <button
                type="button"
                data-testid="minus"
                onClick={this.decreaseQuantity}
                className="plus-minus-btn"
              >
                <BsDashSquare />
              </button>
              <p>{prodcutDetails.quantity}</p>
              <button
                type="button"
                data-testid="plus"
                onClick={this.increaseQuantity}
                className="plus-minus-btn"
              >
                <BsPlusSquare />
              </button>
            </div>
            <button type="button" className="add-to-cart-btn">
              ADD TO CART
            </button>
          </div>
        </div>
        <div className="similar-products-container">
          <h1 className="similar-product-heading">Similar Products</h1>
          <ul className="products-list">
            {similarProducts.map(product => (
              <SimilarProductItem productData={product} key={product.id} />
            ))}
          </ul>
        </div>
      </>
    )
  }

  renderLoadingView = () => (
    <div data-testid="loader" className="products-loader-container">
      <Loader type="ThreeDots" color="#0b69ff" height="50" width="50" />
    </div>
  )

  renderFailureView = () => (
    <div className="products-error-view-container">
      <img
        src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-error-view-img.png"
        alt="error view"
        className="products-failure-img"
      />
      <h1 className="product-failure-heading-text">Product Not Found</h1>
      <Link to="/products" className="continue-shopping-link">
        <button type="button" className="continue-shopping-btn">
          Continue Shopping
        </button>
      </Link>
    </div>
  )

  renderAllProducts = () => {
    const {apiStatus} = this.state

    switch (apiStatus) {
      case apiStatusConstants.success:
        return this.renderProductsListView()
      case apiStatusConstants.failure:
        return this.renderFailureView()
      case apiStatusConstants.inProgress:
        return this.renderLoadingView()
      default:
        return null
    }
  }

  render() {
    return (
      <>
        <Header />
        {this.renderAllProducts()}
      </>
    )
  }
}
export default ProductItemDetails
