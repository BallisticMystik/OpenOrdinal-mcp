
-- Create basic sprite based on prompt
local width = 32
local height = 32
local filename = app.params.filename or "sprite.aseprite"
local prompt = "sprite"

-- Open the existing sprite
local sprite = Sprite(filename)
if not sprite then
  -- Create new sprite if it doesn't exist
  sprite = Sprite(width, height)
  sprite.filename = filename
end

-- Create a simple pattern based on prompt
for y = 0, height - 1 do
  for x = 0, width - 1 do
    if (x + y) % 2 == 0 then
      sprite:putPixel(x, y, Color(0, 0, 255, 255))
    end
  end
end

-- Save the sprite
sprite:saveAs(filename)
