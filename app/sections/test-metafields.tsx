import { createSchema, type HydrogenComponentProps } from "@weaverse/hydrogen";
import { useLoaderData } from "react-router";
import type { loader as productRouteLoader } from "~/routes/products/product";

interface TestMetafieldsProps extends HydrogenComponentProps {
  ref?: React.Ref<HTMLDivElement>;
}

export default function TestMetafields(props: TestMetafieldsProps) {
  const { ref, ...rest } = props;
  const { product } = useLoaderData<typeof productRouteLoader>();

  if (!product?.id) {
    return <div>No product found</div>;
  }

  const productAny = product as any;

  return (
    <div {...rest} ref={ref} style={{ 
      padding: '20px', 
      border: '2px solid #333', 
      margin: '20px 0',
      backgroundColor: '#f5f5f5',
      fontFamily: 'monospace',
      fontSize: '12px'
    }}>
      <h3 style={{ marginTop: 0 }}>🔍 Metafields Debug Panel</h3>
      
      <div style={{ marginBottom: '15px' }}>
        <strong>Product ID:</strong> {product.id}
      </div>

      <div style={{ marginBottom: '15px' }}>
        <strong>Product Handle:</strong> {product.handle}
      </div>

      <div style={{ marginBottom: '15px' }}>
        <strong>Product Keys:</strong>
        <pre style={{ backgroundColor: 'white', padding: '10px', overflow: 'auto' }}>
          {JSON.stringify(Object.keys(product), null, 2)}
        </pre>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <strong>seoVariantsMetafields:</strong>
        <pre style={{ backgroundColor: 'white', padding: '10px', overflow: 'auto', maxHeight: '200px' }}>
          {productAny.seoVariantsMetafields 
            ? JSON.stringify(productAny.seoVariantsMetafields, null, 2)
            : "❌ NOT FOUND"}
        </pre>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <strong>badges (metafields):</strong>
        <pre style={{ backgroundColor: 'white', padding: '10px', overflow: 'auto', maxHeight: '200px' }}>
          {productAny.badges 
            ? JSON.stringify(productAny.badges, null, 2)
            : "❌ NOT FOUND"}
        </pre>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <strong>All metafields:</strong>
        <pre style={{ backgroundColor: 'white', padding: '10px', overflow: 'auto', maxHeight: '200px' }}>
          {productAny.metafields 
            ? JSON.stringify(productAny.metafields, null, 2)
            : "❌ NOT FOUND"}
        </pre>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <strong>Full Product Object (first 50 keys):</strong>
        <pre style={{ backgroundColor: 'white', padding: '10px', overflow: 'auto', maxHeight: '300px' }}>
          {JSON.stringify(
            Object.fromEntries(
              Object.entries(product).slice(0, 50)
            ), 
            null, 
            2
          )}
        </pre>
      </div>
    </div>
  );
}

export const schema = createSchema({
  type: "test-metafields",
  title: "🔍 Test Metafields",
  settings: [],
});
