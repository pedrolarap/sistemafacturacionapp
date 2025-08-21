import { ScrollView, StyleSheet } from "react-native";
import { BorderRadiuses, Card, GridList, Spacings, TextField, Text, View, Image, Button, Colors, Stepper } from "react-native-ui-lib";
import { TouchableOpacity } from "react-native-gesture-handler";
import { useMemo, useState, useEffect, useContext } from "react";
import Icon from 'react-native-vector-icons/Feather';
import { useRouter } from "expo-router";

import DialogContent from "../../components/dialog/DialogContent";
import Divider from "../../components/divider/Divider";
import Chip from "../../components/chip/Chip";
import CartContext from "../../context/cart/CartContext";

export default function ProductList() {
  const [isVisible, setIsVisible] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const router = useRouter();
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://backendsistemafacturacion-production.up.railway.app/api/products/fetchallproducts/');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log(data);
      setProducts(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProductPress = (product) => {
    setSelectedProduct(product);
    setQuantity(1); // Reset quantity to 1 when a new product is selected
    setIsVisible(true);
  };

  const handleAddToCart = () => {
    if (selectedProduct && quantity > 0) {
      addToCart({
        id: selectedProduct.id || selectedProduct._id,
        product_name: selectedProduct.product_name,
        s_price: selectedProduct.s_price,
        o_price: selectedProduct.o_price,
        image: selectedProduct.image,
        quantity: quantity
      });
      setIsVisible(false);
      setQuantity(1);
      
      // Opcional: navegar al carrito automáticamente
      // router.push('/cart/list');
    }
  };

  if (loading) {
    return (
      <View center flex>
        <Text>Loading products...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View center flex>
        <Text $textDanger>Error: {error}</Text>
        <Button label="Retry" onPress={fetchProducts} marginT-10 />
      </View>
    );
  }

  return (
    <View>
      <GridList
        data={products}
        renderItem={({ item }) => <CardItem item={item} onPress={() => handleProductPress(item)} />}
        keyExtractor={item => item.id?.toString() || item._id?.toString()}
        numColumns={2}
        itemSpacing={Spacings.s5}
        listPadding={Spacings.s5}
        contentContainerStyle={{ marginBottom: Spacings.s6 }}
        ListHeaderComponent={
          <TextField
            placeholder="Buscar Producto"
            containerStyle={styles.textField}
            trailingAccessory={<Icon name="search" size={24} />}
            fieldStyle={styles.textFieldInner}
          />
        }
      />

      {selectedProduct && (
        <DialogContent 
          isVisible={isVisible} 
          title={selectedProduct.product_name} 
          onDismiss={() => setIsVisible(false)}
        >
          <Content 
            product={selectedProduct} 
            quantity={quantity}
            setQuantity={setQuantity}
            onAddToCart={handleAddToCart}
            onDismiss={() => setIsVisible(false)} 
          />
        </DialogContent>
      )}
    </View>
  );
}

const CardItem = ({ item, onPress }) => {
  const productName = item.product_name || 'Product';
  const productPrice = item.s_price ? `$${parseFloat(item.s_price).toFixed(2)}` : '$0.00';
  const productImage = item.image || item.mediaUrl || item.thumbnail || 'https://via.placeholder.com/150';
  const stockStatus = item.qty > 0 ? 'En Stock' : 'Sin Stock';

  return (
    <TouchableOpacity onPress={onPress}>
      <Card flex>
        <Card.Section imageSource={{ uri: productImage }} imageStyle={styles.itemImage} />
        <View padding-s2>
          <Text $textDefault>{productName}</Text>
          <Text $textDefault>{productPrice}</Text>
          <Text text90 style={item.qty > 0 ? styles.inStock : styles.outOfStock}>
            {stockStatus} ({item.qty})
          </Text>
        </View>
      </Card>
    </TouchableOpacity>
  );
};

const Content = ({ product, quantity, setQuantity, onAddToCart, onDismiss }) => {
  const [active, setActive] = useState('');
  
  const productImage = product.image || product.mediaUrl || product.thumbnail || 'https://via.placeholder.com/150';
  const productDescription = product.description || 'No hay descripción disponible';
  const productStock = product.qty || product.stock || 0;
  const productPrice = product.s_price ? `$${parseFloat(product.s_price).toFixed(2)}` : '$0.00';
  const totalPrice = (parseFloat(product.s_price || 0) * quantity).toFixed(2);

  const chips = useMemo(() => [
    {
      label: 'Pequeño',
      active: active === 'Pequeño',
    },
    {
      label: 'Mediano',
      active: active === 'Mediano',
    },
    {
      label: 'Grande',
      active: active === 'Grande',
    },
  ], [active]);

  return (
    <View height="91%">
      <Image cover source={{ uri: productImage }} marginB-20 />
      <ScrollView style={{ flex: 1 }}>
        <View marginH-20 marginB-20>
          <Text style={styles.titleSection} text70 marginB-10>Descripción</Text>
          <Text>{productDescription}</Text>
        </View>
        
        <View marginH-20 marginB-20>
          <Text style={styles.titleSection} text70 marginB-10>Variantes</Text>
          <View style={styles.chipWrapper}>
            {chips?.map((c, idx) => (
              <Chip key={idx} label={c.label} active={c.active} onPress={() => setActive(c.label)} />
            ))}
          </View>
        </View>
        
        <View marginH-20 marginB-20>
          <Text style={styles.titleSection} text70 marginB-10>Stock Disponible</Text>
          <Text>{productStock} unidades</Text>
        </View>
        
        <View marginH-20 marginB-20>
          <Text style={styles.titleSection} text70 marginB-10>Precio Unitario</Text>
          <Text style={styles.priceText}>{productPrice}</Text>
        </View>

        <View marginH-20 marginB-20>
          <Text style={styles.titleSection} text70 marginB-10>Cantidad</Text>
          <Stepper 
            minValue={1} 
            maxValue={productStock}
            value={quantity}
            onValueChange={setQuantity}
          />
        </View>

        <View marginH-20 marginB-20>
          <Text style={styles.titleSection} text70 marginB-10>Precio Total</Text>
          <Text style={styles.totalPriceText}>${totalPrice}</Text>
        </View>
      </ScrollView>
      
      <View height={80}>
        <Divider />
        <View style={styles.action}>
          <Stepper 
            minValue={1} 
            maxValue={productStock}
            value={quantity}
            onValueChange={setQuantity}
          />
          <Button
            label={`Agregar (${quantity})`}
            onPress={onAddToCart}
            size={Button.sizes.medium}
            backgroundColor={Colors.$iconPrimary}
            iconSource={() => <Icon name="shopping-cart" size={16} color="#fff" style={styles.iconCart} />}
            disabled={productStock === 0}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  textField: {
    marginVertical: Spacings.s5,
    borderWidth: 0.3,
    padding: Spacings.s2,
    borderRadius: Spacings.s3
  },
  textFieldInner: {
    marginHorizontal: Spacings.s2
  },
  itemImage: {
    width: '100%',
    height: 85,
    borderRadius: BorderRadiuses.br10
  },
  titleSection: { 
    fontWeight: 'bold' 
  },
  chipWrapper: {
    flexDirection: 'row',
    gap: 12,
  },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16
  },
  iconCart: {
    marginRight: 12
  },
  inStock: {
    color: 'green',
    fontSize: 12
  },
  outOfStock: {
    color: 'red',
    fontSize: 12
  },
  priceText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.$iconPrimary
  },
  totalPriceText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.$textDanger
  }
});