import { useRouter } from "expo-router";
import { Dimensions, ScrollView, StyleSheet } from "react-native";
import { Button, Card, Stepper, Text, View } from "react-native-ui-lib";
import { useContext } from "react";
import CartContext from "../../context/cart/CartContext";

const HEIGHT = Dimensions.get('window').height;
const BUTTON_HEIGHT = 55;

export default function List() {
  const router = useRouter();
  const { cartItems, updateQuantity, removeFromCart, getCartTotal } = useContext(CartContext);

  const handleGoToTransaction = () => {
    if (cartItems.length > 0) {
      router.replace('/cart/transactions');
    }
  };

  const handleQuantityChange = (productId, newQuantity) => {
    updateQuantity(productId, newQuantity);
  };

  if (cartItems.length === 0) {
    return (
      <View center flex>
        <Text>Tu carrito está vacío</Text>
        <Button 
          label="Seguir comprando" 
          onPress={() => router.back()} 
          marginT-20 
        />
      </View>
    );
  }

  return (
    <View style={{ height: HEIGHT - BUTTON_HEIGHT }}>
      <ScrollView>
        <View gap={16} paddingV-20>
          {cartItems.map((item) => (
            <ProductItem 
              key={item.id} 
              item={item} 
              onQuantityChange={handleQuantityChange}
              onRemove={() => removeFromCart(item.id)}
            />
          ))}
        </View>
      </ScrollView>
      <Button 
        style={{ height: BUTTON_HEIGHT }} 
        label={`Pagar $${getCartTotal().toFixed(2)}`} 
        fullWidth 
        onPress={handleGoToTransaction} 
        disabled={cartItems.length === 0}
      />
    </View>
  );
}

const ProductItem = ({ item, onQuantityChange, onRemove }) => {
  const totalPrice = (parseFloat(item.s_price) * item.quantity).toFixed(2);

  return (
    <Card>
      <View padding-20>
        <Text style={styles.titleSection} text70 marginB-10>
          {item.product_name}
        </Text>
        
        {item.image && (
          <Image 
            source={{ uri: item.image }} 
            style={styles.productImage}
            marginB-10
          />
        )}
        
        <View spread row marginB-4>
          <Text>Precio Unitario</Text>
          <Text>${parseFloat(item.s_price).toFixed(2)}</Text>
        </View>
        
        <View spread row marginB-4>
          <Text>Cantidad</Text>
          <Text>{item.quantity}</Text>
        </View>
        
        <View spread row marginB-4>
          <Text>Precio Total</Text>
          <Text style={styles.totalText}>${totalPrice}</Text>
        </View>

        <View marginT-10 style={styles.actions}>
          <Stepper 
            small 
            minValue={1} 
            value={item.quantity}
            onValueChange={(newQuantity) => onQuantityChange(item.id, newQuantity)}
          />
          <Button 
            label="Eliminar" 
            size={Button.sizes.small} 
            backgroundColor={Colors.$iconDanger}
            onPress={onRemove}
            marginL-10
          />
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  titleSection: {
    fontWeight: 'bold'
  },
  stepper: {
    alignItems: 'flex-end'
  },
  buttonPayment: {
    justifyContent: 'center',
    alignItems: 'center',
    display: 'flex'
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 8
  },
  totalText: {
    fontWeight: 'bold',
    color: Colors.$iconPrimary
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  }
});