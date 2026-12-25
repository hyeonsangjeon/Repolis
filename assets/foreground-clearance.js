// Keep the edge of a passing tree or sign in view. Measure only the fragments
// between the lens and the traveler, never the origin of an entire instance.
// The same focus vector serves every batch (1 = avatar, -1 = scenic lens only,
// 0 = off). No instance writes, extra render pass or shadow material changes.
export function softenForeground(material,focus){
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  const glow=material.isSpriteMaterial;
  material.customProgramCacheKey=()=>key+(glow?'-soft-glow':'-soft-foreground');
  material.onBeforeCompile=(shader,renderer)=>{
    compile.call(material,shader,renderer);
    shader.uniforms.walkFocus={value:focus};
    // Both meshes and sprites have their final view-space mvPosition here,
    // including parent transforms, instancing and billboard offsets.
    shader.vertexShader='uniform vec4 walkFocus; varying vec4 vSight;\n'+
      shader.vertexShader.replace('#include <logdepthbuf_vertex>',`
        #include <logdepthbuf_vertex>
        vec3 aim=(viewMatrix*vec4(walkFocus.xyz,1.)).xyz;
        float range=max(.01,-aim.z);
        float depth=-mvPosition.z;
        vSight=vec4(mvPosition.xy-aim.xy*(depth/range),depth,range*walkFocus.w);
      `);
    // Project the offset onto a capsule at the traveler's depth. Feather the
    // intersection in depth as well, so passing a trunk doesn't flip sides.
    // Stable screen-door coverage lets overlapping leaves resolve together
    // without alpha sorting. Additive halos can use their existing alpha.
    shader.fragmentShader='varying vec4 vSight;\n'+
      shader.fragmentShader.replace('#include <alphatest_fragment>',`
        if(vSight.w!=0. && vSight.z<abs(vSight.w)){
          float fade=1.-smoothstep(1.38,2.88,vSight.z);
          if(vSight.w>0.){
            float t=vSight.z/vSight.w;
            vec2 offset=vSight.xy;
            offset.y=max(0.,abs(offset.y)-.76*t);
            fade=max(fade,1.-smoothstep(mix(.54,.76,t),mix(1.33,1.22,t),length(offset)));
          }
          fade*=smoothstep(0.,.58,abs(vSight.w)-vSight.z);
          ${glow?'diffuseColor.a*=1.-fade;':
            'if(fade>fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))) discard;'}
        }
        #include <alphatest_fragment>
      `);
  };
  return material;
}
