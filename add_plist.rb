require 'xcodeproj'

project_path = 'ios/App/App.xcodeproj'
project = Xcodeproj::Project.open(project_path)

# Find the App group
app_group = project.main_group.find_subpath(File.join('App'), false)

# Check if the file is already added
file_ref = app_group.files.find { |file| file.path == 'GoogleService-Info.plist' }

if file_ref.nil?
  puts "Adding GoogleService-Info.plist to Xcode project..."
  file_ref = app_group.new_reference('GoogleService-Info.plist')
  
  # Add to all targets
  project.targets.each do |target|
    target.add_file_references([file_ref])
  end
  
  project.save
  puts "Successfully saved Xcode project."
else
  puts "GoogleService-Info.plist is already in the project."
end
