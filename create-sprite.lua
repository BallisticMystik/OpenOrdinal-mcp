-- Create a new sprite with specified dimensions
local width = app.params.width or 32
local height = app.params.height or 32
local filename = app.params.filename or "sprite.aseprite"

-- Create new sprite
local sprite = Sprite(width, height)
sprite.filename = filename

-- Add a background layer
local layer = sprite:newLayer()
layer.name = "Background"

-- Set the sprite as active
app.activeSprite = sprite

-- Save the sprite
sprite:saveAs(filename)
