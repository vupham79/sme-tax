from PIL import Image
import os

def remove_white_background(image_path):
    try:
        img = Image.open(image_path).convert("RGBA")
        datas = img.getdata()

        new_data = []
        for item in datas:
            # Change all white (also shades of whites)
            if item[0] > 240 and item[1] > 240 and item[2] > 240:
                new_data.append((255, 255, 255, 0))
            else:
                new_data.append(item)

        img.putdata(new_data)
        img.save(image_path, "PNG")
        print(f"Processed {image_path}")
    except Exception as e:
        print(f"Error processing {image_path}: {e}")

assets_dir = "public/assets"
icons = ["icon_rocket_3d.png", "icon_coin_3d.png", "icon_shield_3d.png", "icon_calculator_3d.png"]

for icon in icons:
    remove_white_background(os.path.join(assets_dir, icon))
